<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar>
        <ion-title class="app-logo">FriendFinder</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="main-content">
      
      <!-- Загрузка -->
      <div v-if="loading" class="center-state">
        <ion-spinner name="dots" color="primary"></ion-spinner>
      </div>

      <!-- Пустое состояние -->
      <div v-else-if="users.length === 0" class="center-state empty-state">
        <div class="empty-icon">👀</div>
        <h3>Анкеты закончились</h3>
        <p>Загляни позже, мы ищем новых людей.</p>
        <ion-button @click="seedDatabase" class="action-btn" shape="round">
          Заполнить базу (Тест)
        </ion-button>
        <div class="refresh-link" @click="loadUsers">Обновить список</div>
      </div>

      <!-- Свайпер -->
      <div v-else class="swiper-wrapper">
        <swiper
          :effect="'cards'"
          :grabCursor="true"
          :modules="modules"
          class="custom-swiper"
          @swiper="onSwiperInit"
        >
          <swiper-slide v-for="user in users" :key="user.id" class="profile-card">
             
             <div class="card-scroll-content">
                
                <!-- Фото -->
                <div class="photo-area" :style="{ backgroundImage: `url(${user.photo})` }">
                  <div class="age-badge">{{ user.age }}</div>
                </div>

                <!-- Контент -->
                <div class="info-area">
                  <h1 class="user-name">{{ user.name }}</h1>
                  
                  <div class="tags-row">
                    <span v-for="tag in user.interests" :key="tag" class="tag-pill">{{ tag }}</span>
                  </div>

                  <div class="bio-block">
                    <h4>Обо мне</h4>
                    <p>{{ user.bio }}</p>
                  </div>

                  <!-- КНОПКИ ДЕЙСТВИЙ -->
                  <div class="actions-row">
                    <!-- Кнопка Пропустить -->
                    <button class="control-btn pass-btn" @click="handleSwipe('pass')">
                      <ion-icon :icon="closeOutline"></ion-icon>
                    </button>
                    
                    <!-- Кнопка Дружить -->
                    <button class="control-btn like-btn" @click="handleSwipe('like')">
                      <ion-icon :icon="heart"></ion-icon>
                    </button>
                  </div>
                  
                  <div style="height: 30px;"></div>
                </div>
             </div>

          </swiper-slide>
        </swiper>
      </div>

    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButton, IonIcon, IonSpinner, toastController } from '@ionic/vue';
import { closeOutline, heart } from 'ionicons/icons';
import { Swiper, SwiperSlide } from 'swiper/vue';
import { EffectCards } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-cards';
import { auth, db } from '../firebase';
import { collection, getDocs, doc, setDoc, addDoc } from 'firebase/firestore';

const modules = [EffectCards];
const users = ref<any[]>([]);
const loading = ref(true);
const swiperInstance = ref<any>(null);

const loadUsers = async () => {
  loading.value = true;
  const currentUid = auth.currentUser?.uid;
  if (!currentUid) return;
  try {
    const swipesSnapshot = await getDocs(collection(db, "users", currentUid, "swipes"));
    const swipedIds = swipesSnapshot.docs.map(doc => doc.id);
    swipedIds.push(currentUid);
    const usersSnapshot = await getDocs(collection(db, "users"));
    const loadedUsers: any[] = [];
    usersSnapshot.forEach((doc) => {
      if (!swipedIds.includes(doc.id)) loadedUsers.push({ id: doc.id, ...doc.data() });
    });
    users.value = loadedUsers;
  } catch (e) { console.error(e); } finally { loading.value = false; }
};

const onSwiperInit = (swiper: any) => swiperInstance.value = swiper;

const handleSwipe = async (type: 'like' | 'pass') => {
  if (!swiperInstance.value || users.value.length === 0) return;
  const target = users.value[swiperInstance.value.activeIndex];
  if (!target) return;

  const myUid = auth.currentUser?.uid;
  if (myUid) await setDoc(doc(db, "users", myUid, "swipes", target.id), { type, timestamp: new Date() });

  if (type === 'like') {
    const t = await toastController.create({ message: `Запрос отправлен ${target.name}!`, duration: 1500, color: 'primary', position: 'top' });
    t.present();
  }
  swiperInstance.value.slideNext();
  if (swiperInstance.value.isEnd) setTimeout(() => { users.value = []; }, 300);
};

const seedDatabase = async () => {
  const dummies = [
    { name: 'Ева', age: 24, gender: 'Ж', interests: ['Мода', 'Вино'], bio: 'Ищу вдохновение и классных людей.', photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=600' },
    { name: 'Марк', age: 29, gender: 'М', interests: ['Стартапы', 'Бег'], bio: 'Живу работой, отдыхаю бегом.', photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600' },
    { name: 'Алина', age: 22, gender: 'Ж', interests: ['Танцы', 'ТикТок'], bio: 'Снимаю танцы, ищу оператора или партнера.', photo: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=600' },
  ];
  loading.value = true;
  for (const u of dummies) await addDoc(collection(db, "users"), u);
  await loadUsers();
};

onMounted(loadUsers);
</script>

<style scoped>
.app-logo {
  font-weight: 700;
  font-size: 20px;
  color: #2E4A7D !important; /* Принудительный цвет */
  letter-spacing: -0.5px;
}

.main-content { --background: #F5F3EF; }

.center-state {
  height: 100%; display: flex; flex-direction: column;
  justify-content: center; align-items: center; text-align: center; padding: 20px;
}
.empty-icon { font-size: 40px; margin-bottom: 20px; }
.empty-state h3 { font-size: 22px; font-weight: 700; color: #1C1C1C !important; margin-bottom: 8px; }
.empty-state p { color: #8C8C8C !important; margin-bottom: 30px; }
.refresh-link { margin-top: 20px; text-decoration: underline; cursor: pointer; color: #8C8C8C; font-size: 14px; }
.action-btn { --background: #2E4A7D; font-weight: 600; }

.swiper-wrapper {
  height: 100%; width: 100%; padding: 10px 15px 20px 15px;
  display: flex; flex-direction: column;
}
.custom-swiper { width: 100%; height: 100%; }

/* КАРТОЧКА */
.profile-card {
  background-color: #FFFFFF !important; /* ЖЕСТКО БЕЛЫЙ ФОН */
  border-radius: 28px;
  box-shadow: 0 8px 30px rgba(46, 74, 125, 0.08);
  overflow: hidden;
  border: 1px solid rgba(0,0,0,0.03);
}

.card-scroll-content { height: 100%; overflow-y: auto; display: flex; flex-direction: column; }

.photo-area {
  width: 100%; height: 55%; min-height: 380px;
  background-size: cover; background-position: center; position: relative;
}

/* БЕЙДЖ ВОЗРАСТА (ИСПРАВЛЕНО: ЖЕСТКИЙ ЧЕРНЫЙ ТЕКСТ) */
.age-badge {
  position: absolute; top: 20px; left: 20px;
  background: rgba(255, 255, 255, 0.95);
  color: #1C1C1C !important; /* ЖЕСТКИЙ ЧЕРНЫЙ */
  padding: 6px 12px; border-radius: 12px;
  font-weight: 700; font-size: 13px;
  box-shadow: 0 4px 10px rgba(0,0,0,0.1);
}

.info-area { padding: 24px; flex: 1; display: flex; flex-direction: column; }

/* ИМЯ (ИСПРАВЛЕНО: ЖЕСТКИЙ ЧЕРНЫЙ) */
.user-name {
  margin: 0 0 12px 0; font-size: 28px; font-weight: 700;
  color: #1C1C1C !important; /* ЖЕСТКИЙ ЧЕРНЫЙ */
  line-height: 1.1;
  letter-spacing: -0.5px;
}

.tags-row { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 24px; }
.tag-pill {
  padding: 8px 14px;
  background: #F2F4F8; 
  border-radius: 10px;
  font-size: 13px; font-weight: 600;
  color: #2E4A7D !important; /* ЖЕСТКИЙ СИНИЙ */
}

.bio-block h4 {
  font-size: 11px; font-weight: 700; color: #8C8C8C !important;
  text-transform: uppercase; margin-bottom: 8px; letter-spacing: 0.5px;
}

/* ОПИСАНИЕ (ИСПРАВЛЕНО: ЖЕСТКИЙ ЧЕРНЫЙ) */
.bio-block p {
  font-size: 16px; line-height: 1.5; 
  color: #1C1C1C !important; /* ЖЕСТКИЙ ЧЕРНЫЙ */
  margin: 0;
}

.actions-row { margin-top: 35px; display: flex; justify-content: center; gap: 20px; }
.control-btn {
  width: 60px; height: 60px; border-radius: 50%; border: none; cursor: pointer;
  display: flex; align-items: center; justify-content: center; font-size: 26px;
  transition: transform 0.1s;
}
.control-btn:active { transform: scale(0.95); }

.pass-btn { background: #EBEBEB; color: #666; }
.like-btn { background: #2E4A7D; color: white; box-shadow: 0 8px 20px rgba(46, 74, 125, 0.25); }
</style>
