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

    return {
        estados,
        getEstados,
        addEstado,
        updateEstado,
        deleteEstado
    };
});