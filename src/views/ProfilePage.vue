<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar>
        <ion-title style="color: #1C1C1C; font-weight: 700;">Мой профиль</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="saveProfile" class="save-text-btn">Сохранить</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding profile-bg">
      <div v-if="loading" class="center"><ion-spinner color="primary"></ion-spinner></div>
      
      <div v-else class="profile-wrapper fade-in">
        
        <!-- Аватарка -->
        <div class="avatar-header">
          <div class="avatar-circle" :style="{ backgroundImage: `url(${profile.photo})` }"></div>
          <div class="edit-icon" @click="randomizePhoto">
            <ion-icon :icon="cameraOutline"></ion-icon>
          </div>
        </div>

        <!-- Форма -->
        <div class="form-container">
          
          <div class="field-block">
            <label>Имя</label>
            <div class="field-input">
              <ion-input v-model="profile.name" class="styled-input"></ion-input>
            </div>
          </div>

          <div class="field-block">
            <label>Возраст</label>
            <div class="field-input">
               <ion-input type="number" :value="profile.age" @ionInput="profile.age = $event.target.value" class="styled-input"></ion-input>
            </div>
          </div>

          <div class="field-block">
            <label>О себе</label>
            <div class="field-input">
              <ion-textarea v-model="profile.bio" :rows="4" class="styled-input"></ion-textarea>
            </div>
          </div>

        </div>

        <!-- Интересы -->
        <div class="interests-container">
          <label>Мои интересы</label>
          <div class="chips-wrap">
            <div v-for="tag in allInterests" :key="tag" class="tag-chip" :class="{ selected: profile.interests.includes(tag) }" @click="toggleInterest(tag)">
              {{ tag }}
            </div>
          </div>
        </div>

        <button class="logout-btn" @click="logout">Выйти из аккаунта</button>

      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonButton, IonIcon, IonInput, IonTextarea, IonSpinner, toastController } from '@ionic/vue';
import { cameraOutline } from 'ionicons/icons';
import { auth, db } from '../firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';

const router = useRouter();
const loading = ref(true);
const allInterests = ['IT', 'Спорт', 'Кино', 'Музыка', 'Бизнес', 'Игры', 'Аниме', 'Арт', 'Наука'];
const profile = ref<any>({ name: '', age: '', bio: '', interests: [], photo: '' });

onMounted(async () => {
  const uid = auth.currentUser?.uid;
  if (uid) {
    const snap = await getDoc(doc(db, "users", uid));
    if (snap.exists()) profile.value = snap.data();
  }
  loading.value = false;
});

const randomizePhoto = () => profile.value.photo = `https://i.pravatar.cc/500?u=${Math.random()}`;
const toggleInterest = (tag: string) => {
  if (profile.value.interests.includes(tag)) profile.value.interests = profile.value.interests.filter((t: string) => t !== tag);
  else profile.value.interests.push(tag);
};

const saveProfile = async () => {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  try {
    await updateDoc(doc(db, "users", uid), { name: profile.value.name, age: Number(profile.value.age), bio: profile.value.bio, interests: profile.value.interests, photo: profile.value.photo });
    const t = await toastController.create({ message: 'Сохранено', duration: 1000, color: 'primary' });
    t.present();
  } catch (e) { console.error(e); }
};
const logout = async () => { await auth.signOut(); router.replace('/auth'); };
</script>

<style scoped>
/* ГЛОБАЛЬНЫЕ ЦВЕТА СТРАНИЦЫ */
.profile-bg { --background: #F5F3EF; }
.save-text-btn { font-weight: 700; color: #2E4A7D; font-size: 16px; }

/* АВАТАР */
.avatar-header { display: flex; justify-content: center; position: relative; margin-bottom: 30px; margin-top: 10px; }
.avatar-circle { width: 110px; height: 110px; border-radius: 50%; background-color: #ccc; background-size: cover; border: 4px solid #fff; box-shadow: 0 4px 15px rgba(0,0,0,0.05); }
.edit-icon { position: absolute; bottom: 0; right: 36%; background: #1C1C1C; color: white; width: 34px; height: 34px; border-radius: 50%; display: flex; justify-content: center; align-items: center; border: 2px solid white; cursor: pointer; }

/* ПОЛЯ ВВОДА */
.form-container { margin-bottom: 30px; }
.field-block { margin-bottom: 18px; }
.field-block label { display: block; font-size: 12px; font-weight: 700; color: #8C8C8C; margin-bottom: 8px; text-transform: uppercase; }

/* Обертка поля: Белая */
.field-input {
  background: #FFFFFF;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.02);
  border: 1px solid rgba(0,0,0,0.03);
}

/* Сам Инпут: Темный текст */
.styled-input {
  --padding-start: 12px;
  --color: #1C1C1C;
  font-size: 16px;
  height: 48px; /* Для textarea высота авто */
}

/* ИНТЕРЕСЫ */
.interests-container label { display: block; font-size: 12px; font-weight: 700; color: #8C8C8C; margin-bottom: 12px; text-transform: uppercase; }
.chips-wrap { display: flex; flex-wrap: wrap; gap: 10px; }
.tag-chip {
  padding: 8px 16px; background: #FFFFFF; border: 1px solid #E0E0E0; border-radius: 20px;
  font-size: 14px; color: #1C1C1C; font-weight: 500; cursor: pointer;
}
.tag-chip.selected { background: #2E4A7D; color: white; border-color: #2E4A7D; }

.logout-btn {
  display: block; width: 100%; padding: 15px; margin-top: 40px;
  background: none; border: none; color: #FF4D4D; font-weight: 600; font-size: 16px; cursor: pointer;
}

.center { display: flex; height: 100%; justify-content: center; align-items: center; }
.fade-in { animation: fadeIn 0.4s ease-out; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
</style>
