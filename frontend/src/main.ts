// src/main.ts
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { createPinia } from 'pinia'
import Chart from 'primevue/chart'
import 'leaflet/dist/leaflet.css'

// 🔹 PrimeVue y estilos (⬅️ Importar primero estos estilos)
import 'primevue/resources/themes/saga-blue/theme.css'     // Tema principal
import 'primevue/resources/primevue.min.css'               // Estilos base de PrimeVue
import 'primeicons/primeicons.css'                         // Íconos de Prime
import 'primeflex/primeflex.css'                           // Utilidades de layout (grillas, etc.)

// 🔹 Estilos globales y externos
import 'animate.css'

// 🔹 PrimeVue configuración
import PrimeVue from 'primevue/config'

// 🔹 Componentes globales de PrimeVue
import Button from 'primevue/button'
import Card from 'primevue/card'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import Toolbar from 'primevue/toolbar'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import ToastService from 'primevue/toastservice'



const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(PrimeVue)

// 🔹 Registro global de componentes que más usas
app.component('Button', Button)
app.component('Card', Card)
app.component('DataTable', DataTable)
app.component('Column', Column)
app.component('Tag', Tag)
app.component('Toolbar', Toolbar)
app.component('Dialog', Dialog)
app.component('InputText', InputText)
app.component('Password', Password)
app.component('Chart', Chart)
app.use(ToastService)

app.mount('#app')
