import { NextResponse } from "next/server";
import { signupSchema } from "@/lib/validations/auth";

export async function POST(request: Request) {
  const body = await request.json();

  const result = signupSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid signup data",
        errors: result.error.issues.map((issue) => ({
          field: issue.path[0],
          message: issue.message,
        })),
      },
      { status: 400 },
    );
  }

  const validatedData = result.data;

  return NextResponse.json({
    message: "Signup API is working!",
    name: body.name,
    email: body.email,
  });
}
