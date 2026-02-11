<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar>
        <ion-title style="font-weight: 700;">Сообщения</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      
      <div v-if="loading" class="center"><ion-spinner color="primary"></ion-spinner></div>
      <div v-else-if="matches.length === 0" class="empty-state">
        <p>Пока нет диалогов</p>
      </div>

      <ion-list v-else lines="none" class="bg-transparent">
        <ion-item button v-for="user in matches" :key="user.id" class="chat-item" @click="openChat(user)">
          <ion-avatar slot="start" class="chat-avatar"><img :src="user.photo" /></ion-avatar>
          <ion-label>
            <div class="top-row">
              <h2>{{ user.name }}</h2>
              <span class="time" v-if="user.lastMsgTime">{{ formatTime(user.lastMsgTime) }}</span>
            </div>
            <p class="msg-preview" :class="{ 'highlight': !user.lastMsg }">
              {{ user.lastMsg || 'Начать общение' }}
            </p>
          </ion-label>
        </ion-item>
      </ion-list>

    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonAvatar, IonLabel, IonSpinner, onIonViewWillEnter } from '@ionic/vue';
import { auth, db } from '../firebase';
import { collection, getDocs, doc, getDoc, query, where, orderBy, limit } from 'firebase/firestore';

const router = useRouter();
const matches = ref<any[]>([]);
const loading = ref(true);

const formatTime = (ts: any) => ts ? `${ts.toDate().getHours()}:${ts.toDate().getMinutes().toString().padStart(2, '0')}` : '';
const loadMatches = async () => {
  const myUid = auth.currentUser?.uid;
  if (!myUid) return;
  try {
    const q = query(collection(db, "users", myUid, "swipes"), where("type", "==", "like"));
    const querySnapshot = await getDocs(q);
    const promises = querySnapshot.docs.map(async (swipeDoc) => {
      const uSnap = await getDoc(doc(db, "users", swipeDoc.id));
      if (!uSnap.exists()) return null;
      const chatId = [myUid, swipeDoc.id].sort().join('_');
      const msgSnap = await getDocs(query(collection(db, "chats", chatId, "messages"), orderBy("createdAt", "desc"), limit(1)));
      let lastMsg = '', lastMsgTime = null;
      if (!msgSnap.empty) { lastMsg = msgSnap.docs[0].data().text; lastMsgTime = msgSnap.docs[0].data().createdAt; }
      return { id: uSnap.id, ...uSnap.data(), lastMsg, lastMsgTime };
    });
    matches.value = (await Promise.all(promises)).filter(u => u).sort((a: any, b: any) => (b.lastMsgTime?.seconds || 0) - (a.lastMsgTime?.seconds || 0));
  } catch (e) { console.error(e); } finally { loading.value = false; }
};
const openChat = (user: any) => router.push(`/chat/${user.id}`);
onIonViewWillEnter(loadMatches);
</script>

<style scoped>
.center { height: 100%; display: flex; justify-content: center; align-items: center; }
.empty-state { text-align: center; margin-top: 50%; color: #8C8C8C; }
.bg-transparent { background: transparent; padding: 10px; }
.chat-item {
  --background: #FFFFFF;
  --border-radius: 16px;
  margin-bottom: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.02);
}
.chat-avatar { width: 50px; height: 50px; margin-right: 15px; border-radius: 50%; }
.top-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; }
.top-row h2 { font-weight: 600; font-size: 16px; margin: 0; color: var(--ion-text-color); }
.time { font-size: 11px; color: #8C8C8C; }
.msg-preview { color: #8C8C8C; font-size: 14px; }
.highlight { color: var(--ion-color-primary); font-weight: 500; }
</style>
