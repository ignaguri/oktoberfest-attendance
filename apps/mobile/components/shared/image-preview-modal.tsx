import { X } from "lucide-react-native";
import { useCallback, useState } from "react";
import { Image, Modal, Pressable, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MugLoader } from "@/components/ui/mug-loader";
import { IconColors } from "@/lib/constants/colors";
import { useSafeWidth } from "@/lib/layout/use-content-width";

interface ImagePreviewModalProps {
  imageUri: string | null;
  onClose: () => void;
}

/**
 * Full-screen image preview modal
 *
 * Features:
 * - Full-screen black background
 * - Close button (X) in top-right
 * - Tap anywhere to close
 * - Loading indicator while image loads
 * - Works with both remote URLs and local file URIs
 */
export function ImagePreviewModal({ imageUri, onClose }: ImagePreviewModalProps) {
  const [isLoading, setIsLoading] = useState(true);
  const { height: windowHeight } = useWindowDimensions();
  const safeWidth = useSafeWidth();
  const insets = useSafeAreaInsets();

  const handleLoadStart = useCallback(() => {
    setIsLoading(true);
  }, []);

  const handleLoadEnd = useCallback(() => {
    setIsLoading(false);
  }, []);

  return (
    <Modal visible={!!imageUri} transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: "black" }}>
        {/* Close Button */}
        <Pressable
          onPress={onClose}
          style={{
            position: "absolute",
            right: insets.right + 16,
            top: 48,
            zIndex: 10,
            borderRadius: 20,
            backgroundColor: "rgba(0,0,0,0.5)",
            padding: 8,
          }}
        >
          <X size={24} color={IconColors.white} />
        </Pressable>

        {/* Image Container - tap to close */}
        <Pressable
          onPress={onClose}
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            paddingLeft: insets.left,
            paddingRight: insets.right,
          }}
        >
          {/* Loading Indicator */}
          {isLoading && (
            <View style={{ position: "absolute" }}>
              <MugLoader />
            </View>
          )}

          {/* Image */}
          {imageUri && (
            <Image
              source={{ uri: imageUri }}
              style={{
                width: safeWidth,
                height: windowHeight * 0.8,
              }}
              resizeMode="contain"
              alt="Full screen preview"
              accessibilityLabel="Full screen image preview"
              onLoadStart={handleLoadStart}
              onLoadEnd={handleLoadEnd}
            />
          )}
        </Pressable>
      </View>
    </Modal>
  );
}

ImagePreviewModal.displayName = "ImagePreviewModal";
