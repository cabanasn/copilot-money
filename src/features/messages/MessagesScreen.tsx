import { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { Text, Pressable } from '../../components/ui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../hooks/useTheme';
import { FontSize, LineHeight } from '../../theme/typography';
import type { ColorScheme } from '../../theme/colors';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Message {
  id: string;
  text: string;
  sender: 'bot' | 'user';
}

// ─── Module-level constants ───────────────────────────────────────────────────

let _id = 0;
const nextId = () => String(++_id);

const CANNED_REPLY =
  'Thanks for reaching out! Our team will get back to you soon. 🙏';

const GREETING: Message = {
  id: '0',
  text: "Hey! 👋 I'm your Copilot assistant. How can I help you with your finances today?",
  sender: 'bot',
};

// ─── MessageBubble (memo prevents re-render on every keystroke) ───────────────

interface MessageBubbleProps {
  message: Message;
  colors: ColorScheme;
}

const MessageBubble = memo(function MessageBubble({
  message,
  colors,
}: MessageBubbleProps) {
  const isBot = message.sender === 'bot';
  return (
    <View style={[styles.bubbleRow, isBot ? styles.bubbleRowBot : styles.bubbleRowUser]}>
      {isBot && (
        <View style={[styles.avatar, { backgroundColor: colors.headerBg }]}>
          <Text style={styles.avatarEmoji}>🤖</Text>
        </View>
      )}
      <View
        style={[
          styles.bubble,
          isBot
            ? [styles.bubbleBot, { backgroundColor: colors.bubbleBgBot }]
            : [styles.bubbleUser, { backgroundColor: colors.headerBg }],
        ]}
      >
        <Text style={[styles.bubbleText, { color: isBot ? colors.text : colors.textOnColor }]}>
          {message.text}
        </Text>
      </View>
    </View>
  );
});

// ─── MessagesScreen ───────────────────────────────────────────────────────────

interface MessagesScreenProps {
  visible: boolean;
  onClose: () => void;
}

export function MessagesScreen({ visible, onClose }: MessagesScreenProps) {
  const colors = useTheme();
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleSend = useCallback(() => {
    const text = inputText.trim();
    if (!text || isTyping) return;

    setMessages(prev => [{ id: nextId(), text, sender: 'user' }, ...prev]);
    setInputText('');
    setIsTyping(true);

    timeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [
        { id: nextId(), text: CANNED_REPLY, sender: 'bot' },
        ...prev,
      ]);
    }, 1000);
  }, [inputText, isTyping]);

  const renderItem = useCallback(
    ({ item }: { item: Message }) => (
      <MessageBubble message={item} colors={colors} />
    ),
    [colors]
  );

  const keyExtractor = useCallback((item: Message) => item.id, []);

  const sendDisabled = inputText.trim() === '' || isTyping;

  return (
    <Modal
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
      visible={visible}
    >
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        {/* Header */}
        <View
          style={[
            styles.header,
            { backgroundColor: colors.headerBg, paddingTop: insets.top + 12 },
          ]}
        >
          <View style={styles.headerLeft}>
            <View style={[styles.avatar, { backgroundColor: colors.textOnColor }]}>
              <Text style={styles.avatarEmoji}>🤖</Text>
            </View>
            <View>
              <Text style={[styles.agentName, { color: colors.textOnColor }]}>Copilot Support</Text>
              <Text style={[styles.agentStatus, { color: colors.textOnColor, opacity: 0.6 }]}>● Online</Text>
            </View>
          </View>
          <Pressable
            onPress={onClose}
            style={styles.closeButton}
            testID="messages-close-button"
          >
            <Text style={[styles.closeText, { color: colors.textOnColor }]}>✕</Text>
          </Pressable>
        </View>

        {/* Messages + Input */}
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={insets.top}
        >
          <FlatList
            data={messages}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            inverted
            nestedScrollEnabled
            contentContainerStyle={styles.listContent}
          />

          {isTyping && (
            <View testID="typing-indicator">
              <MessageBubble
                message={{ id: 'typing', text: '...', sender: 'bot' }}
                colors={colors}
              />
            </View>
          )}

          <View
            style={[
              styles.inputBar,
              {
                backgroundColor: colors.background,
                borderTopColor: colors.text + '26',
                paddingBottom: insets.bottom + 8,
              },
            ]}
          >
            <TextInput
              style={[styles.input, { color: colors.text }]}
              placeholder="Type a message…"
              placeholderTextColor={colors.text + '80'}
              value={inputText}
              onChangeText={setInputText}
              returnKeyType="send"
              onSubmitEditing={handleSend}
              testID="message-input"
            />
            <Pressable
              onPress={handleSend}
              disabled={sendDisabled}
              accessibilityState={{ disabled: sendDisabled }}
              style={[
                styles.sendButton,
                { backgroundColor: sendDisabled ? '#CCCCCC' : colors.headerBg },
              ]}
              testID="send-button"
            >
              <Text style={[styles.sendText, { color: colors.textOnColor }]}>↑</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarEmoji: { fontSize: FontSize.md },
  agentName: { fontSize: FontSize.base, fontWeight: '700' },
  agentStatus: { fontSize: FontSize.xs },
  closeButton: { padding: 8 },
  closeText: { fontSize: 20 },
  listContent: { paddingHorizontal: 12, paddingVertical: 8 },
  bubbleRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginVertical: 4,
    paddingHorizontal: 12,
  },
  bubbleRowBot: { justifyContent: 'flex-start' },
  bubbleRowUser: { justifyContent: 'flex-end' },
  bubble: {
    maxWidth: '75%',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  bubbleBot: {
    borderRadius: 12,
    borderBottomLeftRadius: 2,
    marginLeft: 8,
  },
  bubbleUser: {
    borderRadius: 12,
    borderBottomRightRadius: 2,
  },
  bubbleText: { fontSize: FontSize.base, lineHeight: LineHeight.base },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: FontSize.base,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendText: { fontSize: FontSize.lg, fontWeight: '700' },
});
