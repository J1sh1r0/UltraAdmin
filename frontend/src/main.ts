// src/main.ts
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

// 🔹 Estilos globales
import 'animate.css'

// 🔹 PrimeVue y estilos
import PrimeVue from 'primevue/config'
import 'primevue/resources/themes/saga-blue/theme.css'     // Tema principal
import 'primevue/resources/primevue.min.css'               // Estilos base de PrimeVue
import 'primeicons/primeicons.css'                         // Íconos de Prime
import 'primeflex/primeflex.css'                           // Utilidades de layout (grillas, etc.)

// 🔹 Componentes globales de PrimeVue
import Button from 'primevue/button'
import Card from 'primevue/card'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import Toolbar from 'primevue/toolbar'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'

const app = createApp(App)

app.use(router)
app.use(PrimeVue)

// 🔹 Registro global de componentes PrimeVue que más usas
app.component('Button', Button)
app.component('Card', Card)
app.component('DataTable', DataTable)
app.component('Column', Column)
app.component('Tag', Tag)
app.component('Toolbar', Toolbar)
app.component('Dialog', Dialog)
app.component('InputText', InputText)

app.mount('#app')
