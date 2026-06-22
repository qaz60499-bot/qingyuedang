declare module 'lottie-web/build/player/lottie_light' {
  interface LoadAnimationOptions {
    container: Element
    renderer: 'svg' | 'canvas' | 'html'
    loop: boolean
    autoplay: boolean
    animationData: unknown
  }

  interface LottieAnimation {
    play(): void
    pause(): void
    destroy(): void
    goToAndPlay(value: number, isFrame?: boolean): void
  }

  const lottie: {
    loadAnimation(options: LoadAnimationOptions): LottieAnimation
  }

  export default lottie
}
