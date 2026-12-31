import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export async function POST() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json(
      {
        success: false,
        message: "User is not logged in",
      },
      { status: 401 },
    );
  }

  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("sessionToken")?.value;

  await prisma.session.delete({
    where: {
      token: sessionToken,
    },
  });

  cookieStore.delete("sessionToken");

  return NextResponse.json({
    success: true,
    message: "Logout successful!",
  });
}
