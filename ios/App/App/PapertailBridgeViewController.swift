import Capacitor

/// The app's Capacitor view controller: registers the plugins that live in this target.
class PapertailBridgeViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(PapertailAuthPlugin())
        bridge?.registerPluginInstance(PapertailStorePlugin())
    }
}
