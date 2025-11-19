import { Patient } from "../../entities/Patient";
import { PatientRepository } from "../../repositories/PatientRepository";

export class GetPatientByCedulaUseCase {
    constructor(private patientRepository: PatientRepository) {}


    async execute(cedula: string): Promise<Patient> {
        const patient = await this.patientRepository.findByCedula(cedula);
        if (!patient) {
            throw new Error("Paciente no encontrado");
        }
        return patient;
    }
}