import 'package:flutter/material.dart';
import 'package:webview_flutter/webview_flutter.dart';
import 'package:url_launcher/url_launcher.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const MyApp());
}

// ==========================================
// MAIN APPLICATION
// ==========================================

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return const MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'VS Tunnel Launcher',
      home: WebViewScreen(),
    );
  }
}

// ==========================================
// WEBVIEW SCREEN
// ==========================================

class WebViewScreen extends StatefulWidget {
  const WebViewScreen({super.key});

  @override
  State<WebViewScreen> createState() => _WebViewScreenState();
}

class _WebViewScreenState extends State<WebViewScreen> {
  late final WebViewController controller;

  @override
  void initState() {
    super.initState();

    controller = WebViewController()
      // Enable JavaScript
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      // Set WebView background
      ..setBackgroundColor(const Color(0xFF000000))
      // Receive URL from JavaScript
      ..addJavaScriptChannel(
        'FlutterBrowser',

        onMessageReceived: (JavaScriptMessage message) async {
          // Convert received text into URL
          final uri = Uri.tryParse(message.message);

          // Allow only valid HTTPS URLs with a hostname
          if (uri != null && uri.scheme == 'https' && uri.host.isNotEmpty) {
            // Open URL in the phone's external browser
            final launched = await launchUrl(
              uri,
              mode: LaunchMode.externalApplication,
            );

            if (!launched) {
              debugPrint('Could not open external browser.');
            }
          }
        },
      )
      // Load your local HTML website
      ..loadFlutterAsset('assets/web/index.html');
  }

  // ==========================================
  // DISPLAY WEBVIEW
  // ==========================================

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF000000),
      body: SafeArea(child: WebViewWidget(controller: controller)),
    );
  }
}
