import { type NextRequest, NextResponse } from "next/server";
import { Container } from "@/src/infrastructure/di/Container";
import { patientRegisterSchema } from "@/src/utils/validator/patientSchema";

// GET - Obtener todos los pacientes
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const cedula = searchParams.get("cedula");
    const formCode = searchParams.get("formCode");
    const doctorId = searchParams.get("doctorId");

    if (cedula) {
      const container = Container.getInstance();
      const patientService = container.get<any>("PatientService");

      // Si se especifica formCode, usar el método con estadísticas
      if (formCode) {
        try {
          const patient = await patientService.getPatientByCedulaWithFormStats(
            cedula,
            formCode,
            doctorId || undefined
          );
          return NextResponse.json({
            patient,
            stats: {
              totalConsultas: patient.totalConsultas,
              ultimaConsulta: patient.ultimaConsultaReal,
              siguienteNumero: patient.siguienteNumeroFormulario,
              ultimoNumero: patient.ultimoNumeroFormulario,
            },
          });
        } catch (error) {
          // Si falla, usar el método normal
          const patient = await patientService.getPatientByCedula(cedula);
          return NextResponse.json({ patient });
        }
      } else {
        const patient = await patientService.getPatientByCedula(cedula);
        return NextResponse.json({ patient });
      }
    }

    const container = Container.getInstance();
    const patientService = container.get<any>("PatientService");
    const patients = await patientService.searchPatients(search || "");
    return NextResponse.json({ patients });
  } catch (error) {
    return NextResponse.json(
      { error: "Error al obtener pacientes" },
      { status: 500 }
    );
  }
}

// POST - Crear nuevo paciente
export async function POST(request: NextRequest) {
  try {
    const {
      cedula,
      nombres,
      apellidos,
      genero,
      fecha_nacimiento,
      tipoPaciente,
      direccion,
      email,
      telefono,
    } = await request.json();

    // Validaciones
    try {
      patientRegisterSchema.parse({
        cedula,
        nombres,
        apellidos,
        genero,
        fecha_nacimiento,
        direccion,
        email,
        telefono,
        tipoPaciente,
      });
    } catch (error: any) {
      return NextResponse.json(
        { error: error.message || "Error al crear paciente" },
        { status: 400 }
      );
    }

    const patient = {
      cedula,
      nombres,
      apellidos,
      genero,
      fecha_nacimiento,
      direccion,
      email,
      telefono,
      tipoPaciente,
      fechaNacimiento: fecha_nacimiento,
    };

    const container = Container.getInstance();
    const patientService = container.get<any>("PatientService");
    const response = await patientService.createPatient(patient);

    const newPatient = {
      id: response.patient_id,
      user_id: response.id,
      cedula: response.cedula,
      nombres: response.nombres,
      apellidos: response.apellidos,
      genero: response.genero,
      edad: response.edad,
      tipoPaciente: response.tipoPaciente,
      ultimaConsulta: "Nunca",
      direccion: response.direccion,
      email: response.email,
      telefono: response.telefono,
      alertas: [],
      fechaNacimiento: response.fechaNacimiento,
    };

    return NextResponse.json({
      success: true,
      patient: newPatient,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Error al crear paciente" },
      { status: error.status || 500 }
    );
  }
}
