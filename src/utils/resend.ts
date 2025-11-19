import nodemailer from "nodemailer";

export const resend = async ({
  to,
  subject,
  html,
}: {
  to: string | string[];
  subject: string;
  html: string;
}) => {
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: "paolapadilla010@gmail.com",
        pass: "vbyrrufzbkomnnhl",
      },
    });

    const response = await transporter.sendMail({
      from: '"SISCLINICA" <paolapadilla010@gmail.com>',
      to: Array.isArray(to) ? to.join(", ") : to,
      subject,
      html,
    });

    return {
      data: response,
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      error: error,
    };
  }
};
