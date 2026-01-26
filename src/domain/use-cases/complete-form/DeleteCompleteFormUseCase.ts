import type { FormHistoryRepository } from "@/src/domain/entities/FormHistoryRepository";

export class DeleteCompleteFormUseCase {
  constructor(private formHistoryRepository: FormHistoryRepository) {}

  async execute(id: string): Promise<{ ok: boolean; message: string }> {
    if (!id) {
      return {
        ok: false,
        message: "ID del formulario es requerido",
      };
    }

    try {
      // Verificar si el formulario existe
      const form = await this.formHistoryRepository.findById(id);
      
      if (!form) {
        return {
          ok: false,
          message: "Formulario no encontrado",
        };
      }

      // Eliminar el formulario
      await this.formHistoryRepository.delete(id);
      
      return {
        ok: true,
        message: "Formulario eliminado exitosamente",
      };
    } catch (error: any) {
      return {
        ok: false,
        message: error.message || "Error al eliminar el formulario",
      };
    }
  }
}
