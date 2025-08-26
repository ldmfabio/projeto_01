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
        console.log("Atualizando estado:", estado);
        await estadoStore.updateEstado({ ...estado });
    } else {
        console.log("Adicionando estado:", estado);
        await estadoStore.addEstado({ ...estado });
    }
    resetForm();
}

function editSelectedEstado(est) {
    Object.assign(estado, { ...est });
}

async function deleteSelectedEstado(id) {
    if (confirm('Tem certeza que deseja excluir este estado?')) {
        console.log("Excluindo estado com ID:", id);
        // Chama a action de delete do store
        await estadoStore.deleteEstado(id);
    }
}
</script>

<template>
    <div>
        <h1>Gerenciamento de Estados</h1>

        <form @submit.prevent="submitEstado">
            <h2>{{ isEditing ? 'Editar Estado' : 'Adicionar Novo Estado' }}</h2>
            <div>
                <label for="nome">Nome:</label>
                <input type="text" id="nome" v-model="estado.nome" required />
            </div>
            <div>
                <label for="sigla">Sigla:</label>
                <input type="text" id="sigla" v-model="estado.sigla" required maxlength="2" />
            </div>
            <button type="submit">{{ isEditing ? 'Salvar Edição' : 'Adicionar Estado' }}</button>
            <button type="button" @click="resetForm">Cancelar</button>
        </form>

        <hr />

        <h2>Lista de Estados</h2>
        <ul>
            <li v-for="est in estadoStore.estados" :key="est.id">
                {{ est.nome }} ({{ est.sigla }})
                <!-- Botões de ação para cada estado -->
                <button @click="editSelectedEstado(est)">Editar</button>
                <button @click="deleteSelectedEstado(est.id)">Excluir</button>
            </li>
        </ul>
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
}
label {
    display: inline-block;
    margin-bottom: 5px;
    font-weight: bold;
    width: 60px; 
}
input[type="text"] {
    padding: 8px;
    border: 1px solid #ccc;
    border-radius: 4px;
    width: calc(100% - 80px); 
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
ul {
    list-style-type: none;
    padding: 0;
}
li {
    margin-bottom: 8px;
    padding: 10px;
    border: 1px solid #eee;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    background-color: #f9f9f9;
}
li button {
    margin-left: 5px;
    padding: 4px 8px;
    font-size: 0.9em;
}
</style>