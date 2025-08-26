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
        console.log("Atualizando cidade:", cidade);
        await cidadeStore.updateCidade({ ...cidade });
    } else {
        console.log("Adicionando cidade:", cidade);
        await cidadeStore.addCidade({ ...cidade });
    }
    resetForm();
}

function editSelectedCidade(cid) {
    Object.assign(cidade, { ...cid });
}

async function deleteSelectedCidade(id) {
    if (confirm('Tem certeza que deseja excluir esta cidade?')) {
        console.log("Excluindo cidade com ID:", id);
        await cidadeStore.deleteCidade(id);
    }
}

function getEstadoNome(estadoId) {
    const estado = estadoStore.estados.find(est => est.id === estadoId);
    return estado ? estado.nome : 'Desconhecido';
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
                    <th>Nome</th>
                    <th>Estado</th>
                    <th>Ações</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="cid in cidadeStore.cidades" :key="cid.id">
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