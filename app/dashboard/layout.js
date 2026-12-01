
import { redirect } from "next/navigation";
import { getAuthenticatedSession, getPaidMemberSession } from "@/lib/auth";
import DashboardSidebar from "@/components/DashboardSidebar";

export default async function DashboardLayout({ children }) {

    // Check login
    const session = await getAuthenticatedSession();

    if (!session || session.role !== "member") {
        redirect("/login");
    }

    // Check successful payment
    const paidSession = await getPaidMemberSession();

    if (!paidSession) {
        redirect("/payment");
    }

    return (
        <DashboardSidebar>
            {children}
        </DashboardSidebar>
    );
}
