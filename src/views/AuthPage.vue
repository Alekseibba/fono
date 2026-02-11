<template>
  <ion-page>
    <ion-content class="auth-content">
      <div class="auth-container">
        
        <div class="header-section fade-in">
          <h1>FriendFinder</h1>
          <p class="subtitle">{{ isLoginMode ? 'Вход в аккаунт' : 'Создание профиля' }}</p>
        </div>

        <div class="card-form fade-in-up">
          
          <!-- Поля Входа -->
          <div class="input-box">
             <label>Email</label>
             <ion-input v-model="email" type="email" placeholder="hello@mail.com" class="custom-input"></ion-input>
          </div>

          <div class="input-box">
             <label>Пароль</label>
             <ion-input v-model="password" type="password" placeholder="••••••" class="custom-input"></ion-input>
          </div>

          <!-- Поля Регистрации -->
          <div v-if="!isLoginMode" class="fade-in">
             <div class="input-box">
                <label>Имя</label>
                <ion-input v-model="newProfile.name" placeholder="Как тебя зовут?" class="custom-input"></ion-input>
             </div>

             <div class="row">
               <div class="input-box half">
                  <label>Возраст</label>
                  <ion-input type="number" :value="newProfile.age" @ionInput="newProfile.age = $event.target.value" class="custom-input"></ion-input>
               </div>
               <div class="input-box half">
                  <label>Пол</label>
                  <ion-select v-model="newProfile.gender" interface="popover" placeholder="Выбрать" class="custom-select">
                    <ion-select-option value="М">М</ion-select-option>
                    <ion-select-option value="Ж">Ж</ion-select-option>
                  </ion-select>
               </div>
             </div>

             <!-- Интересы -->
             <div class="interests-block">
               <label class="section-label">Интересы</label>
               <div class="chips-row">
                 <div v-for="tag in allInterests" :key="tag" class="chip-item" :class="{ active: newProfile.interests.includes(tag) }" @click="toggleInterest(tag)">
                   {{ tag }}
                 </div>
               </div>
             </div>
          </div>

          <!-- Кнопка -->
          <button class="primary-btn" @click="isLoginMode ? handleLogin() : handleRegister()">
             {{ isLoginMode ? 'Войти' : 'Создать аккаунт' }}
          </button>

          <p v-if="isLoginMode" class="forgot-link" @click="handleResetPassword">Забыли пароль?</p>
        
        </div>

        <div class="bottom-switch" @click="isLoginMode = !isLoginMode">
          {{ isLoginMode ? 'Создать новый аккаунт' : 'У меня уже есть аккаунт' }}
        </div>

      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { IonPage, IonContent, IonInput, IonSelect, IonSelectOption, toastController, alertController } from '@ionic/vue';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

const router = useRouter();
const isLoginMode = ref(true);
const email = ref('');
const password = ref('');
const allInterests = ['IT', 'Спорт', 'Кино', 'Музыка', 'Бизнес', 'Игры', 'Аниме', 'Арт', 'Еда', 'Наука'];
const newProfile = ref<any>({ name: '', age: '', gender: '', interests: [], photo: '' });

const toggleInterest = (tag: string) => {
  if (newProfile.value.interests.includes(tag)) newProfile.value.interests = newProfile.value.interests.filter((t: string) => t !== tag);
  else newProfile.value.interests.push(tag);
};

const showToast = async (msg: string) => {
  const t = await toastController.create({ message: msg, duration: 2000, color: 'danger', position: 'top' });
  t.present();
};

const handleLogin = async () => {
  try { await signInWithEmailAndPassword(auth, email.value, password.value); router.replace('/tabs/home'); }
  catch (e) { showToast('Неверный логин или пароль'); }
};

const handleRegister = async () => {
  if(!email.value || !password.value || !newProfile.value.name) return showToast('Заполните все поля');
  try {
    const cred = await createUserWithEmailAndPassword(auth, email.value, password.value);
    await setDoc(doc(db, "users", cred.user.uid), {
      uid: cred.user.uid, email: email.value, name: newProfile.value.name,
      age: Number(newProfile.value.age), gender: newProfile.value.gender,
      interests: newProfile.value.interests, bio: 'Привет! Я тут новенький.',
      photo: `https://i.pravatar.cc/500?u=${cred.user.uid}`
    });
    router.replace('/tabs/home');
  } catch (e) { showToast('Ошибка регистрации. Возможно, email занят.'); }
};

const handleResetPassword = async () => {
  const alert = await alertController.create({
    header: 'Восстановление',
    inputs: [{ name: 'email', type: 'email', placeholder: 'Введите Email' }],
    buttons: ['Отмена', { text: 'Сбросить', handler: async (d) => {
       try { await sendPasswordResetEmail(auth, d.email); } catch(e) {}
    }}]
  });
  await alert.present();
};
</script>

<style scoped>
/* ФОН СТРАНИЦЫ */
.auth-content { --background: #F5F3EF; }
.auth-container { padding: 40px 20px; display: flex; flex-direction: column; justify-content: center; min-height: 100%; }

/* ЗАГОЛОВОК */
.header-section { margin-bottom: 30px; text-align: center; }
.header-section h1 { font-size: 32px; font-weight: 800; color: #1C1C1C; margin: 0; letter-spacing: -0.5px; }
.subtitle { color: #666; font-size: 16px; margin-top: 8px; }

/* КАРТОЧКА БЕЛАЯ */
.card-form {
  background: #FFFFFF;
  padding: 25px;
  border-radius: 24px;
  box-shadow: 0 10px 40px rgba(0,0,0,0.05);
}

/* ПОЛЯ ВВОДА */
.input-box { margin-bottom: 16px; }
.input-box label {
  display: block; font-size: 12px; font-weight: 700; color: #8C8C8C;
  text-transform: uppercase; margin-bottom: 6px; letter-spacing: 0.5px;
}

/* СТИЛИЗАЦИЯ ION-INPUT (ЖЕСТКАЯ) */
.custom-input {
  background: #F2F4F8; /* Светлый фон поля */
  border-radius: 12px;
  --padding-start: 12px;
  --color: #1C1C1C; /* Темный текст */
  --placeholder-color: #999;
  height: 48px;
  font-size: 16px;
  font-weight: 500;
}

.custom-select {
  background: #F2F4F8;
  border-radius: 12px;
  height: 48px;
  --padding-start: 12px;
  width: 100%;
  color: #1C1C1C;
}

.row { display: flex; gap: 12px; }
.half { flex: 1; }

/* КНОПКА */
.primary-btn {
  width: 100%; height: 52px;
  background: #2E4A7D; /* Акцентный синий */
  color: white;
  border: none; border-radius: 16px;
  font-size: 16px; font-weight: 700;
  margin-top: 20px; cursor: pointer;
  box-shadow: 0 6px 20px rgba(46, 74, 125, 0.2);
  transition: 0.2s;
}
.primary-btn:active { transform: scale(0.98); }

/* ИНТЕРЕСЫ */
.section-label { display: block; font-size: 12px; font-weight: 700; color: #8C8C8C; margin: 15px 0 10px 0; text-transform: uppercase; }
.chips-row { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 10px; }
.chip-item {
  padding: 8px 14px; background: #FFFFFF; border: 1px solid #E0E0E0; border-radius: 20px;
  font-size: 13px; color: #333; cursor: pointer; font-weight: 500;
}
.chip-item.active { background: #2E4A7D; color: white; border-color: #2E4A7D; }

.forgot-link { text-align: center; color: #8C8C8C; font-size: 13px; margin-top: 20px; text-decoration: underline; cursor: pointer; }
.bottom-switch { text-align: center; margin-top: 30px; color: #2E4A7D; font-weight: 600; font-size: 14px; cursor: pointer; }

.fade-in { animation: fadeIn 0.4s ease-out; }
.fade-in-up { animation: fadeInUp 0.5s ease-out; }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
</style>
