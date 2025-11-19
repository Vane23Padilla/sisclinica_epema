import { PatientService } from "../../application/services/PatientService";
import { MedicalFormService } from "../../application/services/MedicalFormService";
import { AuthService } from "../../application/services/AuthService";

import { CreatePatientUseCase } from "../../domain/use-cases/patient/CreatePatientUseCase";
import { GetPatientsUseCase } from "../../domain/use-cases/patient/GetPatientsUseCase";
import { SearchPatientsUseCase } from "../../domain/use-cases/patient/SearchPatientsUseCase";
import { CreateMedicalFormUseCase } from "../../domain/use-cases/medical-form/CreateMedicalFormUseCase";
import { GetPatientFormsUseCase } from "../../domain/use-cases/medical-form/GetPatientFormsUseCase";
import { LoginUseCase } from "../../domain/use-cases/auth/LoginUseCase";
import { RegisterUseCase } from "../../domain/use-cases/auth/RegisterUseCase";
import { GetStatisticsUseCase } from "../../domain/use-cases/statistics/GetStatisticsUseCase";

import { InMemoryPatientRepository } from "../repositories/InMemoryPatientRepository";
import { InMemoryMedicalFormRepository } from "../repositories/InMemoryMedicalFormRepository";
import { MySQLUserRepository } from "../repositories/MySQLUserRepository";
import { GetDoctorsUseCase } from "@/src/domain/use-cases/doctor/GetDoctorsUseCase";
import { DoctorService } from "@/src/application/services/DoctorService";
import { UpdateDoctorUseCase } from "@/src/domain/use-cases/doctor/UpdateDoctorUseCase";
import { CompleteFormService } from "@/src/application/services/CompleteFormService";
import { MspFormService } from "@/src/application/services/MspFormService";
import { CreateCompleteFormUseCase } from "@/src/domain/use-cases/complete-form/CreateCompleteFormUseCase";
import { GetMspFormsUseCase } from "@/src/domain/use-cases/msp-form/GetMspFormUseCase";
import { MySQLCompleteFormRepository } from "../repositories/MySQLCompleteFormRepository";
import { MySQLMspFormRepository } from "../repositories/MySQLMspFormRepository";
import { MySQLStatisticsRepository } from "../repositories/MySQLStatisticsRepository";
import { StatisticsService } from "@/src/application/services/StatisticsService";
import { GetRealTimeUpdatesUseCase } from "@/src/domain/use-cases/statistics/GetRealTimeUpdatesUseCase";
import { MySQLPatientRepository } from "../repositories/MySQLPatientRepository";
import { GetPatientByCedulaUseCase } from "@/src/domain/use-cases/patient/GetPatientByCedulaUseCase";
import { MySQLAuditRepository } from "../repositories/MySQLAuditRepository";
import { CreateAuditLogUseCase } from "@/src/domain/use-cases/audit/CreateAuditLogUseCase";
import { AuditService } from "@/src/application/services/AuditService";
import { MySQLOdontologyStatisticsRepository } from "../repositories/MySQLOdontologyStatisticsRepository";
import { GetOdontologyStatisticsUseCase } from "@/src/domain/use-cases/statistics/GetOdontologyStatisticsUseCase";
import { OdontologyStatisticsService } from "@/src/application/services/OdontologyStatisticsService";
import { GetMedicalStatisticsUseCase } from "@/src/domain/use-cases/statistics/GetMedicalStatisticsUseCase";
import { MedicalStatisticsService } from "@/src/application/services/MedicalStatisticsService";
import { MySQLMedicalStatisticsRepository } from "../repositories/MySQLMedicalStatisticsRepository";
import { UpdatePatientUseCase } from "@/src/domain/use-cases/patient/UpdatePatientUseCase";
import { MySQLFormHistoryRepository } from "../repositories/MySQLFormHistoryRepository";

import { GetFormHistoryUseCase } from "@/src/domain/use-cases/history/GetFormHistoryUseCase";

import { FormHistoryService } from "@/src/application/services/FormHistoryService";
import { UpdateCompleteFormUseCase } from "@/src/domain/use-cases/complete-form/UpdateCompleteFormUseCase";
import { GetCompleteFormUseCase } from "@/src/domain/use-cases/complete-form/GetCompleteFormUseCase";
import { GetCompleteByContextUseCase } from "@/src/domain/use-cases/complete-form/GetCompleteByContextUseCase";
import { SendCodeUseCase } from "@/src/domain/use-cases/auth/SendCodeUseCase";
import { ResetPasswordUseCase } from "@/src/domain/use-cases/auth/ResetPasswordUseCase";

export class Container {
  private static instance: Container;
  private services: Map<string, any> = new Map();

  private constructor() {
    this.setupDependencies();
  }

  static getInstance(): Container {
    if (!Container.instance) {
      Container.instance = new Container();
    }
    return Container.instance;
  }

  private setupDependencies() {
    // Repositories
    const patientRepository = new MySQLPatientRepository();
    const medicalFormRepository = new InMemoryMedicalFormRepository();
    const userRepository = new MySQLUserRepository();
    const mspFormRepository = new MySQLMspFormRepository();
    const completeFormRepository = new MySQLCompleteFormRepository();
    const medicalStatisticsRepository = new MySQLMedicalStatisticsRepository();
    const auditRepository = new MySQLAuditRepository();

    const odontologyStatisticsRepository =
      new MySQLOdontologyStatisticsRepository();
    const statisticsRepository = new MySQLStatisticsRepository();
    const formHistoryRepository = new MySQLFormHistoryRepository();

    // Use Cases
    const createPatientUseCase = new CreatePatientUseCase(patientRepository);
    const getPatientsUseCase = new GetPatientsUseCase(patientRepository);
    const searchPatientsUseCase = new SearchPatientsUseCase(patientRepository);
    const getPatientByCedulaUseCase = new GetPatientByCedulaUseCase(
      patientRepository
    );

    const createMedicalFormUseCase = new CreateMedicalFormUseCase(
      medicalFormRepository,
      patientRepository,
      null as any
    );
    const getPatientFormsUseCase = new GetPatientFormsUseCase(
      medicalFormRepository
    );
    /***************** Auth Use Cases ******************/
    const loginUseCase = new LoginUseCase(userRepository);
    const registerUseCase = new RegisterUseCase(userRepository);
    const sendCodeUseCase = new SendCodeUseCase(userRepository);
    const resetPasswordUseCase = new ResetPasswordUseCase(userRepository);
    /*********************************************** */
    const getDoctorsUseCase = new GetDoctorsUseCase(userRepository);
    const updateDoctorUseCase = new UpdateDoctorUseCase(userRepository);
    const getMspFormsUseCase = new GetMspFormsUseCase(mspFormRepository);
    const createCompleteFormUseCase = new CreateCompleteFormUseCase(
      completeFormRepository
    );
    const updateCompleteFormUseCase = new UpdateCompleteFormUseCase(
      completeFormRepository
    );
    const getCompleteFormUseCase = new GetCompleteFormUseCase(
      completeFormRepository
    );
    const getCompleteByContextUseCase = new GetCompleteByContextUseCase(
      completeFormRepository
    );
    const getStatisticsUseCase = new GetStatisticsUseCase(statisticsRepository);
    const getRealTimeUpdatesUseCase = new GetRealTimeUpdatesUseCase(
      statisticsRepository
    );
    const createAuditLogUseCase = new CreateAuditLogUseCase(auditRepository);

    const getOdontologyStatisticsUseCase = new GetOdontologyStatisticsUseCase(
      odontologyStatisticsRepository
    );
    const getMedicalStatisticsUseCase = new GetMedicalStatisticsUseCase(
      medicalStatisticsRepository
    );
    const updatePatientUseCase = new UpdatePatientUseCase(patientRepository);
    const getFormHistoryUseCase = new GetFormHistoryUseCase(
      formHistoryRepository
    );

    // Services
    const patientService = new PatientService(
      createPatientUseCase,
      getPatientsUseCase,
      searchPatientsUseCase,
      getPatientByCedulaUseCase,
      updatePatientUseCase
    );
    // const medicalFormService = new MedicalFormService(
    //   createMedicalFormUseCase,
    //   getPatientFormsUseCase
    // );
    const authService = new AuthService(
      loginUseCase,
      registerUseCase,
      sendCodeUseCase,
      resetPasswordUseCase
    );
    const doctorService = new DoctorService(
      getDoctorsUseCase,
      updateDoctorUseCase
    );
    const statisticsService = new StatisticsService(
      getStatisticsUseCase,
      getRealTimeUpdatesUseCase
    );

    const mspFormService = new MspFormService(getMspFormsUseCase);
    const completeFormService = new CompleteFormService(
      createCompleteFormUseCase,
      updateCompleteFormUseCase,
      getCompleteFormUseCase,
      getCompleteByContextUseCase
    );
    const auditService = new AuditService(createAuditLogUseCase);

    const odontologyStatisticsService = new OdontologyStatisticsService(
      getOdontologyStatisticsUseCase
    );
    const medicalStatisticsService = new MedicalStatisticsService(
      getMedicalStatisticsUseCase
    );
    const formHistoryService = new FormHistoryService(getFormHistoryUseCase);

    // Register services
    this.services.set("PatientService", patientService);
    // this.services.set("MedicalFormService", medicalFormService);
    this.services.set("AuthService", authService);
    this.services.set("DoctorService", doctorService);
    this.services.set("MspFormService", mspFormService);
    this.services.set("StatisticsService", statisticsService);
    this.services.set("CompleteFormService", completeFormService);
    this.services.set("AuditService", auditService);
    this.services.set(
      "OdontologyStatisticsService",
      odontologyStatisticsService
    );
    this.services.set("MedicalStatisticsService", medicalStatisticsService);
    this.services.set("FormHistoryService", formHistoryService);

    // Register repositories for direct access if needed
    this.services.set("PatientRepository", patientRepository);
    this.services.set("MedicalFormRepository", medicalFormRepository);
    this.services.set("UserRepository", userRepository);
    this.services.set("CompleteFormService", completeFormService);
    this.services.set("StatisticsRepository", statisticsRepository);
    this.services.set("AuditRepository", auditRepository);
    this.services.set(
      "OdontologyStatisticsRepository",
      odontologyStatisticsRepository
    );
    this.services.set(
      "MedicalStatisticsRepository",
      medicalStatisticsRepository
    );
    this.services.set("FormHistoryRepository", formHistoryRepository);
  }

  get<T>(serviceName: string): T {
    const service = this.services.get(serviceName);
    if (!service) {
      throw new Error(`Service ${serviceName} not found`);
    }
    return service;
  }
}
