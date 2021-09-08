<template>
  <div class="simplebar">
    <div class="simplebar-wrapper">
      <div class="simplebar-height-auto-observer-wrapper">
        <div class="simplebar-height-auto-observer" />
      </div>
      <div class="simplebar-mask">
        <div class="simplebar-offset">
          <div
            class="simplebar-content-wrapper"
            ref="scrollElement"
            v-on="{
              ...($listeners.scroll && {
                scroll: $listeners.scroll,
              }),
            }"
          >
            <div class="simplebar-content" ref="contentElement">
              <slot></slot>
            </div>
          </div>
        </div>
      </div>
      <div class="simplebar-placeholder" />
    </div>
    <div class="simplebar-track simplebar-horizontal">
      <div class="simplebar-scrollbar" />
    </div>
    <div class="simplebar-track simplebar-vertical">
      <div class="simplebar-scrollbar" />
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator';
import SimpleBar from 'simplebar';

@Component({})
export default class Scrollbar extends Vue {
  simpleBar!: SimpleBar;

  // lastActivatedPosition: { scrollTop: number; scrollLeft: number } = {
  //   scrollTop: 0,
  //   scrollLeft: 0,
  // };

  get scrollElement(): Element {
    return this.simpleBar?.getScrollElement();
  }

  mounted(): void {
    this.simpleBar = new SimpleBar(this.$el as HTMLElement);
  }

  activated(): void {
    // this.simpleBar = new SimpleBar(this.$el as HTMLElement);
    //
    // const scrollElement = this.simpleBar.getScrollElement();
    //
    // if (scrollElement) {
    //   scrollElement.scrollTop = this.lastActivatedPosition.scrollTop;
    //   scrollElement.scrollLeft = this.lastActivatedPosition.scrollLeft;
    //
    //   console.log('activated: ', this.lastActivatedPosition);
    // }
  }

  deactivated(): void {
    // const scrollElement = this.simpleBar.getScrollElement();
    //
    // if (scrollElement) {
    //   const { scrollTop, scrollLeft } = scrollElement;
    //
    //   this.lastActivatedPosition = { scrollTop, scrollLeft };
    // }
  }

  destroyed(): void {
    this.simpleBar.unMount();
  }

  recalculate(): void {
    this.simpleBar.recalculate();
  }

  scrollToTop(): void {
    const scrollElement = this.simpleBar.getScrollElement();

    if (scrollElement) {
      scrollElement.scrollTop = 0;
    }
  }
}
</script>
