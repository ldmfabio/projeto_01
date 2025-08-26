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