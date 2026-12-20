# Install the reference integration

For a code or UI review, start with the [device-free playground](../README.md#try-it-without-hardware). Hardware installation is optional. This guide installs this repository's experimental `hello_fairy` backend, not the separately maintained third-party extension described in the case study.

For everyday household use, evaluate [nzrutman/hello_fairy_ble](https://github.com/nzrutman/hello_fairy_ble) first. It was discovered after this reference implementation and became the backend selected for my house, with local compatibility fixes. Follow that project's current installation guide for its backend; the steps below are for experimenting with this repository's implementation.

## Prepare

The validated device configuration is a 50-bulb BMSL20 / device-reported M4 controller running firmware 1.0.8. Other models and firmware are unverified. The runtime uses a model-specific characteristic handle; a successful setup form does not establish compatibility.

Home Assistant needs a working Bluetooth integration and a connectable adapter or proxy within range. Keep the vendor app closed during use. Back up existing configuration and record any automation, dashboard or HomeKit references before replacing a working integration. Only one backend should control a given device.

## Add the component

1. Build the ZIP from a reviewed checkout with `npm ci` followed by `npm run pack:integration`. The result is `dist/hello-fairy-0.5.1.zip`.
2. Extract the archive into the Home Assistant configuration directory. Confirm that `custom_components/hello_fairy/manifest.json` exists directly under that directory; avoid an extra nested repository folder.
3. Validate Home Assistant configuration, then restart Core to load the Python component.
4. Open **Settings → Devices & services → Add integration → Hello Fairy**. Enter the controller's Bluetooth address privately. Discovery is not automatic, and the setup form validates address syntax rather than probing the hardware.
5. Start with a simple power/color action, inspect command errors, and confirm the physical result. Keep a known working setup available for rollback. Use the entity ID Home Assistant actually assigned; examples use a generic ID.

## Add the optional dashboard

Register `/hello_fairy_static/hello-fairy-card.js?v=0.5.1` as a JavaScript module in dashboard Resources. Use [the example card](../examples/dashboard-card.yaml), replacing its entity ID. See [frontend installation and behavior](frontend.md#install-the-card-in-home-assistant) for details.

The browser needs no Bluetooth permission, token or vendor account. The card sends HA services; the backend owns communication and persisted patterns.

## Updates and rollback

Preserve the previous component files and HA configuration before an update. Rebuild the frontend with source changes, check configuration, and restart Core after changing Python modules. Change the resource URL's version when the browser bundle changes, then refresh open clients.

To revert, stop the replacement backend before restoring the previous one. Restore its component files and any explicitly migrated consumers, validate configuration and restart when Python files changed. Restore the desired light settings and enabled schedules. Avoid deleting configuration entries merely to test a different backend.

See [reliability](reliability.md) for the difference between a completed transmission and confirmed physical output. Share only deliberately sanitized evidence when reporting problems.
