import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, BackHandler, Platform, StyleSheet, View } from "react-native";
import { WebView } from "react-native-webview";
import { StatusBar } from "expo-status-bar";

// ─────────────────────────────────────────────────────────────────────────────
// Set this to your deployed site (your Lovable URL, or a custom domain).
// The app is a thin native shell around the live web app, so the map, blog,
// and everything else are exactly what you see on the web.
// ─────────────────────────────────────────────────────────────────────────────
const SITE_URL = "https://free-from-expectation.vercel.app";

const PAPER = "#e8e1d2";
const INK = "#1f1d1a";

export default function App() {
  const webRef = useRef(null);
  const canGoBack = useRef(false);
  const [loading, setLoading] = useState(true);

  // Android hardware back button walks the web history instead of closing.
  useEffect(() => {
    if (Platform.OS !== "android") return;
    const onBack = () => {
      if (canGoBack.current && webRef.current) {
        webRef.current.goBack();
        return true;
      }
      return false;
    };
    const sub = BackHandler.addEventListener("hardwareBackPress", onBack);
    return () => sub.remove();
  }, []);

  return (
    <View style={styles.container}>
      {/* Dark status-bar text over the light paper background */}
      <StatusBar style="dark" />
      <WebView
        ref={webRef}
        source={{ uri: SITE_URL }}
        style={styles.web}
        containerStyle={styles.web}
        onLoadEnd={() => setLoading(false)}
        onNavigationStateChange={(s) => {
          canGoBack.current = s.canGoBack;
        }}
        allowsBackForwardNavigationGestures /* iOS swipe-back */
        pullToRefreshEnabled
        startInLoadingState
        decelerationRate="normal"
      />
      {loading && (
        <View style={styles.loader} pointerEvents="none">
          <ActivityIndicator size="large" color={INK} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: PAPER },
  web: { flex: 1, backgroundColor: PAPER },
  loader: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: PAPER,
  },
});
