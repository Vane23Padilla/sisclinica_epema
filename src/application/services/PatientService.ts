import { CreatePatientData, Patient } from "@/src/domain/entities/Patient";
import { CreatePatientUseCase } from "@/src/domain/use-cases/patient/CreatePatientUseCase";
import { GetPatientByCedulaUseCase } from "@/src/domain/use-cases/patient/GetPatientByCedulaUseCase";
import { GetPatientsUseCase } from "@/src/domain/use-cases/patient/GetPatientsUseCase";
import { SearchPatientsUseCase } from "@/src/domain/use-cases/patient/SearchPatientsUseCase";
import { UpdatePatientUseCase } from "@/src/domain/use-cases/patient/UpdatePatientUseCase";

export class PatientService {
  constructor(
    private createPatientUseCase: CreatePatientUseCase,
    private getPatientsUseCase: GetPatientsUseCase,
    private searchPatientsUseCase: SearchPatientsUseCase,
    private getPatientByCedulaUseCase: GetPatientByCedulaUseCase,
    private updatePatientUseCase: UpdatePatientUseCase
  ) {}

  async createPatient(data: CreatePatientData): Promise<Patient> {
    return await this.createPatientUseCase.execute(data);
  }

  async getAllPatients(): Promise<Patient[]> {
    return await this.getPatientsUseCase.execute();
  }

  async searchPatients(searchTerm: string): Promise<Patient[]> {
    return await this.searchPatientsUseCase.execute(searchTerm);
  }

  async getPatientByCedula(cedula: string): Promise<Patient> {
    return await this.getPatientByCedulaUseCase.execute(cedula);
  }

  // NUEVO MÉTODO: Para obtener paciente con estadísticas de formularios
  async getPatientByCedulaWithFormStats(
    cedula: string,
    formCode?: string,
    doctorId?: string
  ): Promise<
    Patient & {
      totalConsultas: number;
      ultimaConsultaReal: string;
      siguienteNumeroFormulario: number;
      ultimoNumeroFormulario?: string;
    }
  > {
    // Necesitarías crear un nuevo use case para esto o modificar el existente
    const repository = (this.getPatientByCedulaUseCase as any)
      .patientRepository;
    if (repository.findByCedulaWithFormStats) {
      const patient = await repository.findByCedulaWithFormStats(
        cedula,
        formCode,
        doctorId
      );
      if (!patient) {
        throw new Error("Paciente no encontrado");
      }
      return patient;
    }
    throw new Error("Método no implementado");
  }

  async updatePatient(id: string, data: CreatePatientData): Promise<Patient> {
    return await this.updatePatientUseCase.execute(id, data);
  }
}
