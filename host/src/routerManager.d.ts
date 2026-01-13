declare module "../routerManager.js" {
  export function registerApplication(arg: {
    name: string
    app: () => Promise<{
      bootstrap: () => Promise<void>
      mount: () => Promise<void>
      unmount: () => Promise<void>
    }>
    activeWhen: (path: string) => boolean
  }): void

  export function start(): Promise<void>
}
