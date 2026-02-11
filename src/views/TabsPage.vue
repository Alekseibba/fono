<template>
  <ion-page>
    <ion-tabs>
      <ion-router-outlet></ion-router-outlet>
      <ion-tab-bar slot="bottom" class="custom-tab-bar">
        <ion-tab-button tab="home" href="/tabs/home">
          <ion-icon :icon="albumsOutline" />
          <ion-label>Поиск</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="matches" href="/tabs/matches">
          <ion-icon :icon="chatbubblesOutline" />
          <ion-label>Чаты</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="profile" href="/tabs/profile">
          <ion-icon :icon="personOutline" />
          <ion-label>Профиль</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonTabs, IonRouterOutlet, IonTabBar, IonTabButton, IonLabel, IonIcon } from '@ionic/vue';
import { albumsOutline, chatbubblesOutline, personOutline } from 'ionicons/icons';
</script>

<style scoped>
.custom-tab-bar {
  --background: #FFFFFF; /* Белый подвал */
  border-top: 1px solid rgba(0,0,0,0.03);
  padding-bottom: 5px; padding-top: 5px;
}
ion-tab-button {
  --color-selected: var(--ion-color-primary); /* Синий активный */
  --color: #A0A0A0; /* Серый неактивный */
}
ion-tab-button ion-label { font-weight: 500; font-size: 11px; margin-top: 3px; }
</style>
