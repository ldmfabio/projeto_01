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