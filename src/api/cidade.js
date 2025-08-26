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