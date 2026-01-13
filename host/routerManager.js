// 替代single-spa, single-spa速度太慢
const apps = []; // 存储注册的微前端应用

export function registerApplication({ name, app, activeWhen }) {
  apps.push({
    name,
    app, // 包含应用的生命周期函数
    activeWhen, // 判断当前路径是否需要激活此应用的函数
    status: 'NOT_LOADED', // 初始状态
  });
}
export { reroute as start };

async function loadApp(app) {
  if (app.status !== 'NOT_LOADED') return;
  app.status = 'LOADING';
  await (await app.app()).bootstrap(); // 初始化应用
  app.status = 'NOT_MOUNTED';
}

async function mountApp(app) {
  if (app.status !== 'NOT_MOUNTED') return;
  app.status = 'MOUNTING';
  await (await app.app()).mount();
  app.status = 'MOUNTED';
}

async function unmountApp(app) {
  if (app.status !== 'MOUNTED') return;
  app.status = 'UNMOUNTING';
  await (await app.app()).unmount(); //
  app.status = 'NOT_MOUNTED';
}

function pathToActiveApps() {
  const path = window.location.pathname;
  return apps.filter((app) => app.activeWhen(path));
}

async function reroute() {
  await run(); // load
  await run(); // mount
  async function run() {
    let activeApps = pathToActiveApps();

    const appsToUnmount = apps.filter(
      (app) => !activeApps.includes(app) && app.status === 'MOUNTED',
    );
    const appsToLoad = activeApps.filter((app) => app.status === 'NOT_LOADED');
    let appsToMount = activeApps.filter((app) => app.status === 'NOT_MOUNTED');
    // 卸载不需要的应用
    await Promise.all(appsToUnmount.map(unmountApp));
    // 加载新的应用
    await Promise.all(appsToLoad.map(loadApp));
    // 挂载新的应用
    await Promise.all(appsToMount.map(mountApp));
  }
}

window.history.pushState = patchedUpdateState(window.history.pushState, 'pushState');
window.history.replaceState = patchedUpdateState(window.history.replaceState, 'replaceState');

window.addEventListener('popstate', () => {
  dispatchBeforeRoutingEvent('popstate', location.href);
  dispatchRoutingEvent('popstate');
  reroute();
});


function patchedUpdateState(updateState, methodName) {
  return function () {
    const urlBefore = window.location.href;
    const newUrl = arguments[2] || '';

    dispatchBeforeRoutingEvent(methodName, newUrl);

    const result = updateState.apply(this, arguments);
    const urlAfter = window.location.href;
    reroute();

    if (urlBefore !== urlAfter) {
      dispatchRoutingEvent(methodName);
    }

    return result;
  };
}

function dispatchBeforeRoutingEvent(methodName, newUrl) {
  const event = new CustomEvent('mfe-before-routing-event', {
    detail: {
      trigger: methodName,
      newUrl: new URL(newUrl, location.origin).href,
    },
  });
  window.dispatchEvent(event);
}

function dispatchRoutingEvent(methodName) {
  const event = new CustomEvent('mfe-routing-event', {
    detail: {
      trigger: methodName,
    },
  });
  window.dispatchEvent(event);
}
