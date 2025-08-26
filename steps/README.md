# Guia Passo a Passo: Construindo um CRUD Completo com Vue.js (Pinia) e Django REST Framework

Este guia detalha o processo de criação de uma aplicação Vue.js (utilizando Pinia para gerenciamento de estado) que interage com um backend Django REST Framework para realizar operações CRUD (Criar, Ler, Atualizar, Excluir) em dois modelos: `Estado` e `Cidade`, com `Cidade` possuindo um relacionamento com `Estado`.

_Vale ressaltar que o Backend de onde os dados serão consumidos aqui nesta aplicação exemplo, foi desenvolvido nas aulas do 1º Trimestre da disciplina de Projeto Integrador._

## Pré-requisitos

Antes de iniciar o desenvolvimento do frontend, certifique-se de que seu backend Django REST Framework esteja configurado e funcionando corretamente, com os seguintes elementos:

*   **Modelos Django:**
    *   `Estado`: com campos `nome` e `sigla`.
    *   `Cidade`: com campo `nome` e um `ForeignKey` para `Estado`.
*   **Serializers Django REST Framework:**
    *   `EstadoSerializer`.
    *   `CidadeSerializer` (que pode lidar com o ID do `Estado` para escrita e opcionalmente incluir o nome do estado para leitura).
*   **ViewSets Django REST Framework:**
    *   `EstadoViewSet` (ModelViewSet).
    *   `CidadeViewSet` (ModelViewSet).
*   **URLs:**
    *   Endpoints configurados, tipicamente em `http://localhost:8000/api/estados/` e `http://localhost:8000/api/cidades/`.
*   **CORS:** O Django-CORS-Headers configurado para permitir requisições do seu frontend Vue.js (ex: `http://localhost:5173`).

## Estrutura do Projeto Vue.js

O projeto Vue.js será organizado da seguinte forma:

```bash
├── public/
├── src/
│   ├── api/          # Serviços para comunicação com a API REST
│   │   ├── estado.js
│   │   └── cidade.js
│   ├── assets/       # Arquivos estáticos
│   ├── components/   # Componentes reutilizáveis (se houver)
│   ├── router/
│   │   └── index.js  # Configuração das rotas
│   ├── stores/       # Stores Pinia para gerenciamento de estado
│   │   ├── estado.js
│   │   └── cidade.js
│   ├── views/        # Componentes de "páginas"
│   │   ├── HomeView.vue
│   │   ├── EstadoView.vue
│   │   └── CidadeView.vue
│   ├── App.vue       # Componente raiz da aplicação
│   └── main.js       # Ponto de entrada da aplicação
├── index.html
├── package.json
└── ... outros arquivos de configuração
```

## 1. Configuração Inicial do Projeto Vue.js

1.1.  **Crie um novo projeto Vue.js:**

Crie uma nova pasta e abra esta pasta criada no seu Visual Studio Code. Agora, no terminal do Visual Studio Code, execute o seguinte comando:

```bash
    npm init vue@latest .
```
Siga as instruções, escolhendo **Vue Router** e **Pinia** quando perguntado. Também habilite o **ESLint** e o **Prettier**.

![Imagem 1 - npm init do vue](img/01_npm_init.png)

1.2.  **Instale o Axios:**
```bash
    npm install axios
```
O Axios será usado para fazer requisições HTTP para o backend.

1.3. **Instale as dependências**
Também instale as dependências do projeto com o seguinte comando:

```bash
    npm install
```
1.4. **Execute o projeto:**
Agora já é possível executar sua aplicação VueJS. Para isso, execute o seguinte comando:

```bash
    npm run dev
```

Isso fará com que a aplicação seja executada na porta 5173. Portanto, no browser (Edge, Firefox, Chrome ou outro), acesse o endereço: http://localhost:5173. A imagem que vocẽ verá é a seguinte:

![Imagem 2 - Execução da aplicação](img/02_execucao.png)

## 2. Implementação do CRUD para o Modelo `Estado`

Começaremos com o CRUD do modelo `Estado`, que é mais simples por não ter relacionamentos.

### 2.1. Serviço API para `Estado` (`src/api/estado.js`)

Dentro da pasta `src`, crie a pasta `api` e, dentro da pasta `api`, crie o arquivo `estado.js`.

Crie este arquivo para encapsular as chamadas à API relacionadas aos estados.
**Atenção:** Garanta que `API_BASE_URL` termine com uma barra (`/`).

```javascript
import axios from "axios";

const API_BASE_URL = "http://localhost:8000/api/estados/";

export default class EstadoAPI {
    async getEstadosAll() {
        try {
            const response = await axios.get(API_BASE_URL);
            return response.data;
        } catch (error) {
            console.error("Erro ao buscar estados:", error);
            throw error;
        }
    }

    async addEstado(estado) {
        try {
            const response = await axios.post(API_BASE_URL, estado);
            return response.data;
        } catch (error) {
            console.error("Erro ao adicionar estado:", error);
            throw error;
        }
    }

    async updateEstado(estado) {
        try {
            const url = `${API_BASE_URL}${estado.id}/`;
            const response = await axios.put(url, estado);
            return response.data;
        } catch (error) {
            console.error("Erro ao atualizar estado:", error);
            throw error;
        }
    }

    async deleteEstado(id) {
        try {
            const url = `${API_BASE_URL}${id}/`;
            const response = await axios.delete(url);
            return response;
        } catch (error) {
            console.error("Erro ao excluir estado:", error);
            throw error;
        }
    }
}
```
**Explicando o código**
- `import axios`: Importa a biblioteca Axios para fazer requisições HTTP.
- `API_BASE_URL`: Define a URL base da API, onde as operações CRUD serão feitas.
- `export default class EstadoAPI`: Define uma classe chamada `EstadoAPI`.
- `getEstadosAll`: Busca todos os estados da API.
- `addEstado`: Adiciona um novo estado na API.
- `updateEstado`: Atualiza um estado existente na API.
- `deleteEstado`: Exclui um estado da API.

### 2.2. Store Pinia para `Estado` (`src/stores/estado.js`)

Crie este `store` para gerenciar o estado da aplicação relacionado aos estados (lista, operações CRUD).

Para criá-lo, observe que dentro da pasta `src` há uma pasta chamada `stores`. Dentro desta pasta, crie o arquivo `estado.js`.

```javascript
import { ref } from 'vue'
import { defineStore } from 'pinia'
import EstadoAPI from '@/api/estado'

const estadoApi = new EstadoAPI();

export const useEstadoStore = defineStore('estado', () => {
    const estados = ref([]);

    async function getEstados() {
        try {
            const data = await estadoApi.getEstadosAll();
            estados.value = data;
        } catch (error) {
            console.error("Erro no store ao buscar estados:", error);
            throw error;
        }
    }

    async function addEstado(estadoParaAdicionar) {
        try {
            const novoEstado = await estadoApi.addEstado(estadoParaAdicionar);
            estados.value.push(novoEstado);
        } catch (error) {
            console.error("Erro no store ao adicionar estado:", error);
            throw error;
        }
    }

    async function updateEstado(estadoParaAtualizar) {
        try {
            const estadoAtualizado = await estadoApi.updateEstado(estadoParaAtualizar);
            const index = estados.value.findIndex(est => est.id === estadoAtualizado.id);
            if (index !== -1) {
                estados.value[index] = estadoAtualizado;
            }
        } catch (error) {
            console.error("Erro no store ao atualizar estado:", error);
            throw error;
        }
    }

    async function deleteEstado(idParaExcluir) {
        try {
            await estadoApi.deleteEstado(idParaExcluir);
            estados.value = estados.value.filter(est => est.id !== idParaExcluir);
        } catch (error) {
            console.error("Erro no store ao excluir estado:", error);
            throw error;
        }
    }

    return { estados, getEstados, addEstado, updateEstado, deleteEstado };
});
```

**Explicando o código**

- `import { ref } from 'vue'`: Importa o `ref` do Vue para criar referências reativas.
- `import { defineStore } from 'pinia'`: Importa o `defineStore` do Pinia para criar o `store`.
- `EstadoAPI`: Importa a classe `EstadoAPI` criada anteriormente.
- const `estadoApi = new EstadoAPI()`: Cria uma instância da classe `EstadoAPI`.

- `export const useEstadoStore = defineStore('estado', () => {`: Define o `store` com o nome 'estado'.
- `const estados = ref([])`: Cria uma referência reativa para armazenar a lista de estados.
- `async function getEstados() {`: Define a função `getEstados` para buscar os estados da API.
- `async function addEstado(estadoParaAdicionar) {`: Define a função `addEstado` para adicionar um novo estado na API.
- `async function updateEstado(estadoParaAtualizar) {`: Define a função `updateEstado` para atualizar um estado existente na API.
- `async function deleteEstado(idParaExcluir) {`: Define a função `deleteEstado` para excluir um estado da API.

- `return { estados, getEstados, addEstado, updateEstado, deleteEstado }`: Retorna um objeto com as funções do `store` e a referência reativa `estados`.

### 2.3. Componente Vue para `Estado` (`src/views/EstadoView.vue`)

Observe que dentro da pasta `src` há uma pasta chamada `views`. Dentro desta pasta, crie o arquivo `EstadoView.vue`.

Este é o componente de interface que usará o `store` Pinia para exibir a lista de estados e fornecer formulários para adicionar/editar e botões para excluir.

```javascript
<script setup>
import { reactive, onMounted, computed } from 'vue'
import { useEstadoStore } from '@/stores/estado'

const estadoStore = useEstadoStore();

const defaultEstado = { id: 0, nome: '', sigla: '' };
const estado = reactive({ ...defaultEstado });

const isEditing = computed(() => estado.id !== 0);

onMounted(async () => {
    await estadoStore.getEstados();
})

function resetForm() {
    Object.assign(estado, { ...defaultEstado });
}

async function submitEstado() {
    if (isEditing.value) {
        await estadoStore.updateEstado({ ...estado });
    } else {
        await estadoStore.addEstado({ ...estado });
    }
    resetForm();
}

function editSelectedEstado(est) {
    Object.assign(estado, { ...est });
}

async function deleteSelectedEstado(id) {
    if (confirm('Tem certeza que deseja excluir este estado?')) {
        await estadoStore.deleteEstado(id);
    }
}
</script>

<template>
    <div>
        <h1>Gerenciamento de Estados</h1>

        <!-- Formulário para Adicionar/Editar Estado -->
        <form @submit.prevent="submitEstado">
            <h2>{{ isEditing ? 'Editar Estado' : 'Adicionar Novo Estado' }}</h2>
            <div>
                <label for="nome">Nome:</label>
                <input type="text" id="nome" v-model="estado.nome" required />
            </div>
            <div>
                <label for="sigla">Sigla (UF):</label>
                <input type="text" id="sigla" v-model="estado.sigla" maxlength="2" required />
            </div>
            <button type="submit">{{ isEditing ? 'Salvar Edição' : 'Adicionar Estado' }}</button>
            <button type="button" @click="resetForm">Cancelar</button>
        </form>

        <hr />

        <h2>Lista de Estados</h2>
        <table class="estado-table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Nome</th>
                    <th>Sigla</th>
                    <th>Ações</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="est in estadoStore.estados" :key="est.id">
                    <td>{{ est.id }}</td>
                    <td>{{ est.nome }}</td>
                    <td>{{ est.sigla }}</td>
                    <td>
                        <button @click="editSelectedEstado(est)">Editar</button>
                        <button @click="deleteSelectedEstado(est.id)">Excluir</button>
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
</template>

<style scoped>
div {
    margin: 20px;
    font-family: sans-serif;
}
form {
    margin-bottom: 20px;
    padding: 15px;
    border: 1px solid #ccc;
    border-radius: 5px;
}
form div {
    margin-bottom: 10px;
    display: flex;
    align-items: center;
}
label {
    display: inline-block;
    margin-bottom: 5px;
    font-weight: bold;
    width: 80px;
}
input[type="text"] {
    padding: 8px;
    border: 1px solid #ccc;
    border-radius: 4px;
    flex-grow: 1;
}
button {
    padding: 8px 15px;
    margin-right: 10px;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    background-color: #007bff;
    color: white;
}
button:hover {
    background-color: #0056b3;
}
button[type="button"] {
    background-color: #6c757d;
}
button[type="button"]:hover {
    background-color: #545b62;
}

.estado-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 20px;
}
.estado-table th, .estado-table td {
  border: 1px solid #ddd;
  padding: 10px;
  text-align: left;
}
.estado-table th {
  background-color: #f2f2f2;
  font-weight: bold;
}
.estado-table button {
  margin-right: 5px;
  padding: 6px 10px;
  font-size: 0.85em;
}
</style>
```

**Explicando o código**

- `reactive` cria um objeto reativo para o estado.
- `onMounted` executa uma função assíncrona assim que o componente for montado.
- `useEstadoStore` acessa o `store` Pinia.
- `resetForm` limpa o formulário.
- `submitEstado` envia o formulário para o backend.
- `editSelectedEstado` preenche o formulário com os dados do estado selecionado.
- `deleteSelectedEstado` exclui o estado selecionado.
- `isEditing` indica se estamos editando um estado.
- `estado` armazena o estado atual.

### 2.4. Configuração da Rota para `EstadoView` (`src/router/index.js`)

Adicione a rota para o `EstadoView` no Vue Router.

Para tal, observe que dentro da pasta `src` há uma pasta `router`. Dentro dela há um arquivo chamado `index.js`. Este arquivo existe por conta de, na criação da aplicação vue, você ter indicado que usaria o **Vue Router**.

```javascript
import { createRouter, createWebHistory } from 'vue-router'
import EstadoView from '../views/EstadoView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/estados',
      name: 'estados',
      component: EstadoView
    }
  ]
})

export default router
```

## 3. Implementação do CRUD para o Modelo `Cidade`

Começaremos com o CRUD do modelo `Estado`, que é mais simples por não ter relacionamentos.

### 3.1. Serviço API para Cidade (src/api/cidade.js)

Crie o serviço de API para as operações CRUD de cidades. 

Na pasta `src` há uma pasta chamada `api`. Portanto, dentro da pasta `api` crie um arquivo chamado `cidade.js`.

> Atenção: Garanta que `API_BASE_URL` termine com uma barra (/).

```javascript
import axios from "axios";

const API_BASE_URL = "http://localhost:8000/api/cidades/";

export default class CidadeAPI {
    async getCidadesAll() {
        try {
            const response = await axios.get(API_BASE_URL);
            return response.data;
        } catch (error) {
            console.error("Erro ao buscar cidades:", error);
            throw error;
        }
    }

    async addCidade(cidade) {
        try {
            const response = await axios.post(API_BASE_URL, cidade);
            return response.data;
        } catch (error) {
            console.error("Erro ao adicionar cidade:", error);
            throw error;
        }
    }

    async updateCidade(cidade) {
        try {
            const url = `${API_BASE_URL}${cidade.id}/`;
            const response = await axios.put(url, cidade);
            return response.data;
        } catch (error) {
            console.error("Erro ao atualizar cidade:", error);
            throw error;
        }
    }

    async deleteCidade(id) {
        try {
            const url = `${API_BASE_URL}${id}/`;
            const response = await axios.delete(url);
            return response;
        } catch (error) {
            console.error("Erro ao excluir cidade:", error);
            throw error;
        }
    }
}
```

### 3.2. Store Pinia para Cidade (src/stores/cidade.js)

Crie o `store` para gerenciar o estado das `cidades`.

Para tal, observe que dentro da pasta `src` há uma pasta chamada `stores`. Portanto, dentro da pasta `stores` crie um arquivo chamado `cidade.js`

```javascript
import { ref } from 'vue'
import { defineStore } from 'pinia'

import CidadeAPI from '@/api/cidade'

const cidadeApi = new CidadeAPI();

export const useCidadeStore = defineStore('cidade', () => {
    const cidades = ref([]);

    async function getCidades() {
        try {
            const data = await cidadeApi.getCidadesAll();
            cidades.value = data;
        } catch (error) {
            console.error("Erro no store ao buscar cidades:", error);
            throw error;
        }
    }

    async function addCidade(cidadeParaAdicionar) {
        try {
            const novaCidade = await cidadeApi.addCidade(cidadeParaAdicionar);
            cidades.value.push(novaCidade);
        } catch (error) {
            console.error("Erro no store ao adicionar cidade:", error);
            throw error;
        }
    }

    async function updateCidade(cidadeParaAtualizar) {
        try {
            const cidadeAtualizada = await cidadeApi.updateCidade(cidadeParaAtualizar);
            const index = cidades.value.findIndex(cid => cid.id === cidadeAtualizada.id);
            if (index !== -1) {
                cidades.value[index] = cidadeAtualizada;
            }
        } catch (error) {
            console.error("Erro no store ao atualizar cidade:", error);
            throw error;
        }
    }

    async function deleteCidade(idParaExcluir) {
        try {
            await cidadeApi.deleteCidade(idParaExcluir);
            cidades.value = cidades.value.filter(cid => cid.id !== idParaExcluir);
        } catch (error) {
            console.error("Erro no store ao excluir cidade:", error);
            throw error;
        }
    }

    return {
        cidades,
        getCidades,
        addCidade,
        updateCidade,
        deleteCidade
    };
});
```

### 3.3. Componente Vue para Cidade (src/views/CidadeView.vue)

Este componente será responsável pela interface de gerenciamento de `cidades`, incluindo um `select` para o campo `estado`. Ele precisará acessar o `useEstadoStore` para popular este `select`.

Para criar o arquivo, observe que dentro da pasta `src` há uma pasta chamada `views`. Portanto, dentro da pasta `views` crie um arquivo chamado `CidadeView.vue`

```javascript
<script setup>
import { reactive, onMounted, computed } from 'vue'
import { useCidadeStore } from '@/stores/cidade'
import { useEstadoStore } from '@/stores/estado'

const cidadeStore = useCidadeStore();
const estadoStore = useEstadoStore();

const defaultCidade = { id: 0, nome: '', estado: null };
const cidade = reactive({ ...defaultCidade });

const isEditing = computed(() => cidade.id !== 0);

onMounted(async () => {
    await cidadeStore.getCidades();
    await estadoStore.getEstados();
})

function resetForm() {
    Object.assign(cidade, { ...defaultCidade });
}

async function submitCidade() {
    if (isEditing.value) {
        await cidadeStore.updateCidade({ ...cidade });
    } else {
        await cidadeStore.addCidade({ ...cidade });
    }
    resetForm();
}

function editSelectedCidade(cid) {
    Object.assign(cidade, { ...cid });
}

async function deleteSelectedCidade(id) {
    if (confirm('Tem certeza que deseja excluir esta cidade?')) {
        await cidadeStore.deleteCidade(id);
    }
}

function getEstadoNome(estadoId) {
    const estado = estadoStore.estados.find(est => est.id === estadoId);
    return estado ? `${estado.nome} (${estado.sigla})` : 'Desconhecido';
}
</script>

<template>
    <div>
        <h1>Gerenciamento de Cidades</h1>

        <!-- Formulário para Adicionar/Editar Cidade -->
        <form @submit.prevent="submitCidade">
            <h2>{{ isEditing ? 'Editar Cidade' : 'Adicionar Nova Cidade' }}</h2>
            <div>
                <label for="nome">Nome:</label>
                <input type="text" id="nome" v-model="cidade.nome" required />
            </div>
            <div>
                <label for="estado">Estado:</label>
                <select id="estado" v-model="cidade.estado" required>
                    <option :value="null" disabled>Selecione um estado</option>
                    <option v-for="est in estadoStore.estados" :key="est.id" :value="est.id">
                        {{ est.nome }} ({{ est.sigla }})
                    </option>
                </select>
            </div>
            <button type="submit">{{ isEditing ? 'Salvar Edição' : 'Adicionar Cidade' }}</button>
            <button type="button" @click="resetForm">Cancelar</button>
        </form>

        <hr />

        <h2>Lista de Cidades</h2>
        <table class="cidade-table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Nome</th>
                    <th>Estado</th>
                    <th>Ações</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="cid in cidadeStore.cidades" :key="cid.id">
                    <td>{{ cid.id }}</td>
                    <td>{{ cid.nome }}</td>
                    <td>{{ getEstadoNome(cid.estado) }}</td>
                    <td>
                        <button @click="editSelectedCidade(cid)">Editar</button>
                        <button @click="deleteSelectedCidade(cid.id)">Excluir</button>
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
</template>

<style scoped>
div {
    margin: 20px;
    font-family: sans-serif;
}
form {
    margin-bottom: 20px;
    padding: 15px;
    border: 1px solid #ccc;
    border-radius: 5px;
}
form div {
    margin-bottom: 10px;
    display: flex;
    align-items: center;
}
label {
    display: inline-block;
    margin-bottom: 5px;
    font-weight: bold;
    width: 80px;
}
input[type="text"], select {
    padding: 8px;
    border: 1px solid #ccc;
    border-radius: 4px;
    flex-grow: 1;
}
button {
    padding: 8px 15px;
    margin-right: 10px;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    background-color: #007bff;
    color: white;
}
button:hover {
    background-color: #0056b3;
}
button[type="button"] {
    background-color: #6c757d;
}
button[type="button"]:hover {
    background-color: #545b62;
}

.cidade-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 20px;
}
.cidade-table th, .cidade-table td {
  border: 1px solid #ddd;
  padding: 10px;
  text-align: left;
}
.cidade-table th {
  background-color: #f2f2f2;
  font-weight: bold;
}
.cidade-table button {
  margin-right: 5px;
  padding: 6px 10px;
  font-size: 0.85em;
}
</style>
```

### 3.4. Configuração da Rota para CidadeView (src/router/index.js)

Adicione a rota para o `CidadeView` no Vue Router.

```javascript
import { createRouter, createWebHistory } from 'vue-router'
import EstadoView from '../views/EstadoView.vue'
import CidadeView from '../views/CidadeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/estados',
      name: 'estados',
      component: EstadoView
    },
    {
      path: '/cidades',
      name: 'cidades',
      component: CidadeView
    }
  ]
})

export default router
```

## 4. Criação do Menu de Navegação Global (`App.vue`)

Para facilitar a navegação entre as diferentes seções da aplicação, adicione um menu global no componente `App.vue`.

```javascript
<script setup>
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <header>
    <div class="wrapper">
      <nav>
        <RouterLink to="/estados">Estados</RouterLink>
        <RouterLink to="/cidades">Cidades</RouterLink>
      </nav>
    </div>
  </header>

  <RouterView />
</template>

<style scoped>
header {
  line-height: 1.5;
  max-height: 100vh;
}

nav {
  width: 100%;
  font-size: 12px;
  text-align: center;
  margin-top: 2rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1rem;
}

nav a.router-link-exact-active {
  color: var(--color-text);
  font-weight: bold;
}

nav a.router-link-exact-active:hover {
  background-color: transparent;
}

nav a {
  display: block;
  padding: 0.5rem 1rem;
  border-left: none;
  margin-bottom: 0.5rem;
  text-decoration: none;
  color: var(--color-text);
  transition: background-color 0.3s ease;
}

nav a:hover {
  background-color: rgba(0, 0, 0, 0.05);
  border-radius: 4px;
}

@media (min-width: 1024px) {
  header {
    display: flex;
    place-items: center;
    padding-right: calc(var(--section-gap) / 2);
    flex-direction: column;
    justify-content: flex-start;
    align-items: flex-start;
    width: 180px;
    min-height: 100vh;
    padding: 1rem;
    background-color: #f0f0f0;
    border-right: 1px solid #ccc;
  }

  header .wrapper {
    display: flex;
    place-items: flex-start;
    flex-wrap: wrap;
    flex-direction: column;
    align-items: flex-start;
  }

  nav {
    text-align: left;
    margin-left: 0;
    font-size: 1rem;
    padding: 1rem 0;
    margin-top: 1rem;
    align-items: flex-start;
  }
}
</style>
```