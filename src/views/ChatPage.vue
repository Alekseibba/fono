<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/tabs/matches" text=""></ion-back-button>
        </ion-buttons>
        <ion-title v-if="friend">
          <div class="chat-header">
            <ion-avatar class="header-avatar"><img :src="friend.photo" /></ion-avatar>
            <span>{{ friend.name }}</span>
          </div>
        </ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="chat-content" ref="contentRef">
      <div class="messages-container">
        <div v-for="msg in messages" :key="msg.id" class="message-wrapper" :class="{ 'my-message': msg.senderId === currentUserId }">
          <div class="bubble">
            {{ msg.text }}
            <div class="time">{{ formatTime(msg.createdAt) }}</div>
          </div>
        </div>
      </div>
    </ion-content>

    <ion-footer class="chat-footer">
      <div class="input-bar">
        <input v-model="newMessage" placeholder="Сообщение..." @keyup.enter="sendMessage" class="chat-input"/>
        <button class="send-btn" @click="sendMessage" :disabled="!newMessage.trim()">
          <ion-icon :icon="send" />
        </button>
      </div>
    </ion-footer>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick, onUnmounted } from 'vue';
import { useRoute } from 'vue-router';
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonFooter, IonButtons, IonBackButton, IonAvatar, IonIcon } from '@ionic/vue';
import { send } from 'ionicons/icons';
import { auth, db } from '../firebase';
import { doc, getDoc, collection, addDoc, query, orderBy, onSnapshot, Timestamp } from 'firebase/firestore';

const route = useRoute();
const contentRef = ref<any>(null);
const friendId = route.params.id as string;
const currentUserId = auth.currentUser?.uid;

const friend = ref<any>(null);
const messages = ref<any[]>([]);
const newMessage = ref('');
let unsubscribe: any = null;

const getChatId = (uid1: string, uid2: string) => [uid1, uid2].sort().join('_');
const chatId = getChatId(currentUserId!, friendId);

onMounted(async () => {
  const friendSnap = await getDoc(doc(db, "users", friendId));
  if (friendSnap.exists()) friend.value = friendSnap.data();

  const q = query(collection(db, "chats", chatId, "messages"), orderBy("createdAt", "asc"));
  unsubscribe = onSnapshot(q, (snapshot) => {
    messages.value = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    nextTick(() => contentRef.value.$el.scrollToPoint(0, 99999, 300));
  });
});

onUnmounted(() => { if (unsubscribe) unsubscribe(); });

const sendMessage = async () => {
  if (!newMessage.value.trim()) return;
  const text = newMessage.value;
  newMessage.value = '';
  await addDoc(collection(db, "chats", chatId, "messages"), { text, senderId: currentUserId, createdAt: Timestamp.now() });
};

const formatTime = (ts: any) => ts ? `${ts.toDate().getHours()}:${ts.toDate().getMinutes().toString().padStart(2, '0')}` : '';
</script>

<style scoped>
.chat-content { --background: #efe7dd; }
.chat-header { display: flex; align-items: center; gap: 10px; font-weight: 600; font-size: 16px; }
.header-avatar { width: 34px; height: 34px; }
.messages-container { padding: 15px; padding-bottom: 20px; display: flex; flex-direction: column; gap: 6px; }
.message-wrapper { display: flex; width: 100%; }
.message-wrapper.my-message { justify-content: flex-end; }
.bubble { max-width: 80%; padding: 8px 12px; border-radius: 12px; font-size: 15px; box-shadow: 0 1px 2px rgba(0,0,0,0.1); line-height: 1.3; background: white; color: black; border-bottom-left-radius: 2px; }
.my-message .bubble { background: #dcf8c6; border-bottom-left-radius: 12px; border-bottom-right-radius: 2px; }
.time { font-size: 10px; color: #999; text-align: right; margin-top: 3px; }
.my-message .time { color: #7fad71; }
.chat-footer { background: #f0f0f0; padding: 8px; }
.input-bar { display: flex; align-items: center; background: white; border-radius: 25px; padding: 5px 5px 5px 15px; }
.chat-input { flex: 1; border: none; outline: none; font-size: 16px; padding: 5px; }
.send-btn { background: #6200ee; border: none; width: 36px; height: 36px; border-radius: 50%; color: white; display: flex; align-items: center; justify-content: center; cursor: pointer; }
.send-btn:disabled { background: #ccc; }
</style>
