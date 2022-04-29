<template>
  <div class="virtual-scroll" :class="{ 'virtual-scroll--scrolling': isScrolling }" :style="viewportStyle">
    <component :is="containerTag">
      <slot name="before" />

      <component :is="contentTag" :style="spacerStyle">
        <template v-for="(item, i) in visibleItems">
          <slot :item="item" :index="i" :scroller="scroller" />
        </template>
      </component>

      <slot name="after" />
    </component>
  </div>
</template>

<script lang="ts">
import { Component, Prop, ProvideReactive, Vue, Watch } from 'vue-property-decorator';
import throttle from 'lodash.throttle';
import Timer from '@/common/timer';

@Component({})
export default class VirtualScroll extends Vue {
  @ProvideReactive('scroller')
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

  @Watch('items')
  @Watch('itemSize')
  onChangeItemsAndItemSize(): void {
    this.calcStartIndex();
  }

  @Watch('disabled')
  onChangeDisabled(value: boolean): void {
    if (value) {
      this.destroy();
    } else {
      this.init();
    }
  }

  readonly nodePadding = 2;

  isScrolling = false;

  scrollTimer!: Timer;

  scrollTop = 0;

  scrollerHeight = 0;

  startIndex = 0;

  resizeObserver = new ResizeObserver(() => {
    this.calcScrollerHeight();
  });

  throttleHandleScrolling = throttle(this.handleScrolling, 50);

  timerId!: ReturnType<typeof setTimeout>;

  get viewportHeight(): number {
    return this.items.length * this.itemSize;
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
      this.$nextTick().then(this.init);
    }
  }

  beforeDestroy(): void {
    this.destroy();
  }

  init(): void {
    this.scroller.addEventListener('scroll', this.onScroll, { passive: true });
    this.calcScrollerHeight();
    this.listenResize();
  }

  destroy(): void {
    this.scroller.removeEventListener('scroll', this.onScroll);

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

  calcStartIndex(): void {
    this.scrollTop = this.scroller.scrollTop;

    const startNode = Math.round(this.scrollTop / this.itemSize) - this.nodePadding;
    const startIndex = Math.max(0, startNode);

    if (this.startIndex !== startIndex) {
      this.startIndex = startIndex;
    }
  }

  handleScrolling(): void {
    clearTimeout(this.timerId);
    this.isScrolling = true;

    this.timerId = setTimeout(() => {
      this.isScrolling = false;
    }, 100);
  }

  onScroll(): void {
    this.throttleHandleScrolling();
    requestAnimationFrame(this.calcStartIndex);
  }
}
</script>
