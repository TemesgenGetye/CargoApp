import { Image } from 'expo-image';
import { cssInterop } from 'nativewind';
import WebView from 'react-native-webview';

cssInterop(Image, { className: 'style' });
cssInterop(WebView, { className: 'style' });
