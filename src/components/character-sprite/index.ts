import type { Properties } from '@aegis-framework/pandora';

import Component from '../../lib/Component';

/**
 * Character definition for sprite rendering
 */
export interface CharacterDefinition {
  layers: string[];
  layer_assets?: Record<string, Record<string, string>>;
}

/**
 * Layer state configuration
 */
export interface LayerState {
  asset: string;
  classes: string[];
}

/**
 * Props for CharacterSprite component
 */
export interface CharacterSpriteProps extends Properties {
  character: CharacterDefinition | string;
  src: string;
  directory: string;
  width: number;
  height: number;
  ratio: number;
}

/**
 * State for CharacterSprite component
 */
export interface CharacterSpriteState extends Properties {
  layers: Record<string, LayerState | null>;
}

class CharacterSprite extends Component<CharacterSpriteProps, CharacterSpriteState> {
  static override tag = 'character-sprite';

  private _resizeHandler: (() => void) | null = null;

  constructor() {
    super();

    this.props = {
      character: '',
      src: '',
      directory: '',
      width: 0,
      height: 0,
      ratio: 0,
    };

    this.state = {
      layers: {},
    };
  }

  override onStateUpdate(property: string, _oldValue: unknown, newValue: unknown): Promise<void> {
    if (property === 'layers') {
      const wrapper = this.querySelector('[data-content="wrapper"]') as HTMLElement | null;

      // The first time, the whole sprite is drawn. After that, only the layers
      // that changed are, so a layer playing its exit animation stays on
      // screen until it ends and the other layers don't start theirs again.
      if (wrapper === null || typeof this.props.character === 'string') {
        return this.forceRender().then(() => {
          this.resize();
          return Promise.resolve();
        });
      }

      return this.updateLayers(wrapper, newValue as Record<string, LayerState | null>).then(() => {
        this.resize();
        return Promise.resolve();
      });
    }

    return Promise.resolve();
  }

  /**
   * The file a layer's sprite name points to in the character's layer_assets,
   * or the name itself when it's already a file.
   */
  layerAsset(layer: string, asset: string): string {
    const { character } = this.props;

    if (typeof character === 'object' && typeof character.layer_assets === 'object' && character.layer_assets !== null) {
      const layerAssets = character.layer_assets[layer];

      if (typeof layerAssets === 'object' && layerAssets !== null && typeof layerAssets[asset] === 'string') {
        return layerAssets[asset];
      }
    }

    return asset;
  }

  /**
   * Bring the layer images in line with the state: add the new ones, change
   * the ones whose sprite or classes changed and remove the ones that left.
   * A layer marked `data-visibility="invisible"` is on its way out and removes
   * itself when its animation ends, so it's left alone.
   */
  async updateLayers(wrapper: HTMLElement, layers: Record<string, LayerState | null>): Promise<void> {
    const { character, directory } = this.props as { character: CharacterDefinition; directory: string };
    const loading: Promise<void>[] = [];

    for (const layer of character.layers) {
      const layerState = layers[layer];
      let image = wrapper.querySelector(`[data-layer="${layer}"]:not([data-visibility="invisible"])`) as HTMLImageElement | null;

      if (typeof layerState !== 'object' || layerState === null) {
        image?.remove();
        continue;
      }

      if (image === null) {
        image = document.createElement('img');
        image.dataset.layer = layer;
        image.style.zIndex = String(character.layers.indexOf(layer));
        wrapper.appendChild(image);
      }

      const source = `${directory}${this.layerAsset(layer, layerState.asset)}`;

      if (image.getAttribute('src') !== source) {
        image.setAttribute('src', source);
      }

      image.dataset.sprite = layerState.asset;

      const classes = new Set(layerState.classes.filter((name) => name !== ''));

      for (const name of [...image.classList]) {
        if (!classes.has(name)) {
          image.classList.remove(name);
        }
      }

      for (const name of classes) {
        image.classList.add(name);
      }

      if (!image.complete) {
        const pending = image;

        loading.push(new Promise((resolve) => {
          pending.addEventListener('load', () => resolve(), { once: true });
          pending.addEventListener('error', () => resolve(), { once: true });
        }));
      }
    }

    await Promise.all(loading);

    // The sprite is as large as its largest layer, as when it's first drawn
    let maxHeight = 0;
    let maxWidth = 0;

    for (const image of wrapper.querySelectorAll('[data-layer]:not([data-visibility="invisible"])') as NodeListOf<HTMLImageElement>) {
      maxHeight = Math.max(maxHeight, image.naturalHeight);
      maxWidth = Math.max(maxWidth, image.naturalWidth);
    }

    // A layer that changed but kept the sprite's size leaves the props as they
    // are: setting them again would size the wrapper from the pictures'
    // natural size after resize () has fitted it to the screen.
    if (maxHeight > 0 && (maxHeight !== this.props.height || maxWidth !== this.props.width)) {
      this.setProps({
        ratio: maxWidth / maxHeight,
        height: maxHeight,
        width: maxWidth,
      });

      wrapper.style.height = `${maxHeight}px`;
    }
  }

  override onPropsUpdate(property: string, _oldValue: unknown, newValue: unknown, _oldObject: CharacterSpriteProps, newObject: CharacterSpriteProps): Promise<void> {
    if (property === 'src') {
      if (typeof newValue === 'string' && newValue.trim() !== '') {
        const img = document.createElement('img');
        img.src = newValue;

        this.element().find('img:not(:first-child)').each((element) => {
          element.remove();
        });

        const firstImg = this.element().find('img').get(0);

        if (firstImg) {
          firstImg.setAttribute('src', newValue);
        }
      }
    }

    if (property === 'width' || property === 'height') {
      const { height, width } = newObject;
      this.content('wrapper').style({
        height: `max(${height}px, 80vh)`,
        width: `max(${width}px, 80vh)`,
      });

      // The width above is only a starting point: fit the sprite to the
      // height it has on screen, whenever its size changes.
      this.resize();
    }

    return Promise.resolve();
  }

  override willMount(): Promise<void> {
    return Promise.resolve();
  }

  override didMount(): Promise<void> {
    this._resizeHandler = () => {
      this.resize();
    };

    window.addEventListener('resize', this._resizeHandler);

    this.resize();

    return Promise.resolve();
  }

  override willUnmount(): Promise<void> {
    if (this._resizeHandler) {
      window.removeEventListener('resize', this._resizeHandler);
      this._resizeHandler = null;
    }

    return Promise.resolve();
  }

  resize(): void {
    const { width, height, ratio } = this.props;

    const actualHeight = parseInt(getComputedStyle(this).height.replace('px', ''));
    const realWidth = actualHeight * ratio;

    this.content('wrapper').style({
      width: `${realWidth}px`,
    });

    this.content('wrapper').find('[data-layer]').each((layer) => {
      const layerEl = layer as HTMLImageElement;

      layerEl.onload = () => {
        if (layerEl.naturalWidth !== width) {
          layerEl.style.width = `${(layerEl.naturalWidth * realWidth) / width}px`;
        }

        if (layerEl.naturalHeight !== height) {
          layerEl.style.height = 'auto';
        }
      };
    });
  }

  override render(): Promise<string> {
    const { character, directory } = this.props;

    if (typeof character === 'string') {
      return Promise.resolve('<div data-content="wrapper"></div>');
    }

    const promises: Promise<{ layer: string; image: HTMLImageElement; classes: string[]; sprite: string }>[] = [];

    for (const layer of character.layers) {
      const localLayer = this.state.layers[layer];

      if (typeof localLayer === 'object' && localLayer !== null) {
        const { classes } = localLayer;
        const asset = this.layerAsset(layer, localLayer.asset);

        if (typeof asset === 'string') {
          promises.push(new Promise((resolve) => {
            const image = new Image();

            image.src = `${directory}${asset}`;

            image.onload = () => {
              resolve({ layer, image, classes, sprite: localLayer.asset });
            };
          }));
        }
      }
    }

    return Promise.all(promises).then((assets) => {
      return new Promise((resolve) => {
        const wrapper = document.createElement('div');
        wrapper.dataset.content = 'wrapper';

        let maxHeight = 0;
        let maxWidth = 0;

        for (const asset of assets) {
          const { image, layer, classes, sprite } = asset;

          const height = image.naturalHeight;
          const width = image.naturalWidth;

          if (height > maxHeight) {
            maxHeight = height;
          }

          if (width > maxWidth) {
            maxWidth = width;
          }

          image.style.zIndex = String(character.layers.indexOf(layer));
          image.dataset.layer = layer;
          image.dataset.sprite = sprite;

          image.classList.add(...classes);

          wrapper.appendChild(image);
        }

        this.setProps({
          ratio: maxWidth / maxHeight,
          height: maxHeight,
          width: maxWidth,
        });

        wrapper.style.height = `${maxHeight}px`;

        resolve(wrapper.outerHTML);
      });
    });
  }
}

export default CharacterSprite;
