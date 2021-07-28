<template>
  <div class="virtual-scroll" :style="viewportStyle">
    <component :is="containerTag">
      <slot name="before" />

      <component :is="contentTag" :style="spacerStyle">
        <template v-for="(item, i) in visibleItems">
          <slot :item="item" :index="i" />
        </template>
      </component>

      <slot name="after" />
    </component>
  </div>
</template>

<script lang="ts">
import { Component, Prop, Vue, Watch } from 'vue-property-decorator';

@Component({})
export default class VirtualScroll extends Vue {
  @Prop({ type: Element, default: null })
  scroller!: Element;

  @Prop({ type: String, default: 'div' })
  containerTag!: string;

  @Prop({ type: String, default: 'div' })
  contentTag!: string;

  @Prop({ type: Array, default: () => [], required: true })
  items!: unknown[];

  @Prop({ type: Number, default: 0 })
  itemSize!: number;

  @Prop({ type: Boolean, default: false })
  disabled!: boolean;

  @Watch('disabled')
  onChangeDisabled(value: boolean): void {
    if (value) {
      this.destroy();
    } else {
      this.init();
    }
  }

  scrollTop = 0;

  scrollerHeight = 0;

  nodePadding = 3;

  resizeObserver = new ResizeObserver(() => {
    this.calcScrollerHeight();
  });

  get viewportHeight(): number {
    return this.items.length * this.itemSize;
  }

  get startIndex(): number {
    const startNode = Math.floor(this.scrollTop / this.itemSize) - this.nodePadding;
    return Math.max(0, startNode);
  }

  get visibleNodeCount(): number {
    const count = Math.ceil(this.scrollerHeight / this.itemSize) + 2 * this.nodePadding;
    return Math.min(this.items.length - this.startIndex, count);
  }

  get visibleItems(): unknown[] {
    return this.disabled ? this.items : this.items.slice(this.startIndex, this.startIndex + this.visibleNodeCount);
  }

  get offsetY(): number {
    return this.startIndex * this.itemSize;
  }

  get spacerStyle(): { transform: string } | null {
    return this.disabled ? null : { transform: `translate3d(0, ${this.offsetY}px, 0)` };
  }

  get viewportStyle(): { 'min-height': string } | null {
    return this.disabled ? null : { 'min-height': `${this.viewportHeight}px` };
  }

  mounted(): void {
    if (!this.disabled) {
      this.init();
    }
  }

  beforeDestroy(): void {
    this.destroy();
  }

  init(): void {
    setTimeout(() => {
      this.scroller.addEventListener('scroll', this.handleScroll, { passive: true });
      this.calcScrollerHeight();
      this.listenResize();
    });
  }

  destroy(): void {
    this.scroller.removeEventListener('scroll', this.handleScroll);

    this.unListenResize();
  }

  calcScrollerHeight(): void {
    this.scrollerHeight = this.scroller.clientHeight;
  }

  listenResize(): void {
    this.resizeObserver.observe(this.scroller);
  }

  unListenResize(): void {
    this.resizeObserver.disconnect();
  }

  handleScroll(): void {
    requestAnimationFrame(() => {
      this.scrollTop = this.scroller.scrollTop;
    });
  }
}
</script>
