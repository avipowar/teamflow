import { NextResponse } from "next/server";
import { signupSchema } from "@/lib/validations/auth";
import bcrypt from "bcrypt";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";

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
  const hashedPassword = await bcrypt.hash(validatedData.password, 10);

  try {
    const user = await prisma.user.create({
      data: {
        name: validatedData.name,
        email: validatedData.email,
        password: hashedPassword,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "User created successfully!",
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      // duplicate email handling
      return NextResponse.json(
        {
          success: false,
          message: "Email already registered. Please login.",
        },
        { status: 409 },
      );
    }

    // Other unexpected errors
    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong. Please try again.",
      },
      { status: 500 },
    );
  }
}
