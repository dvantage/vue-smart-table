<template>
  <div ref="element">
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

  get element(): HTMLElement {
    return this.$refs.element as HTMLElement;
  }

  get scrollElement(): Element {
    return this.simpleBar?.getScrollElement();
  }

  mounted(): void {
    this.simpleBar = new SimpleBar(this.element);
  }

  destroyed(): void {
    this.simpleBar.unMount();
  }

  scrollToTop(): void {
    this.simpleBar.getScrollElement().scrollTop = 0;
  }
}
</script>
