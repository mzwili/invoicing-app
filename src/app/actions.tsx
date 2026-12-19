"use server";

import { Customers, Invoices, Status } from "@/database/schema";
import { db } from "@/database";
import { redirect } from "next/navigation";
import { auth } from '@clerk/nextjs/server';
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import Stripe from 'stripe';
import { headers } from "next/headers";
import { Resend } from 'resend';
import {  InvoiceCreatedEmail } from '@/emails/invoice-created';

const stripe = new Stripe(String(process.env.STRIPE_API_SECRET));
const resend = new Resend(process.env.RESEND_API_KEY);

export async function createActions(formData: FormData){
    const { userId } = await auth();
    

    if ( !userId ) {
        return;
    }

    const amount =  parseFloat(String(formData.get('amount')));
    const description = formData.get('description') as string;
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;

    const [customer] = await db.insert(Customers)
    .values({
        name,
        email,
        userId
    }).returning({
        id: Customers.id
    })

    const results = await db.insert(Invoices)
    .values({
        amount,
        description,
        userId,
        customerId: customer.id,
        status:'open'
    }).returning({
        id: Invoices.id
    });

    const { data, error } = await resend.emails.send({
        from: 'QuestInvo <quest@mzdev.info>',
        to: [email],
        subject: 'You have a new Invoice',
        react: <InvoiceCreatedEmail invoiceId={results[0].id} />, 
    });

    redirect(`/invoices/${results[0].id}`)
    
}

export async function updateStatusAction(formData: FormData){
    const { userId } = await auth();

    if(!userId){
        return;
    }

    const id = formData.get('id') as string;
    const status = formData.get('status') as Status;

    const results = await db.update(Invoices)
        .set({ status})
        .where(
            and(
                eq(Invoices.id, parseInt(id)),
                eq(Invoices.userId, userId)
            )
        )
    revalidatePath(`/invoices/${id}`, 'page')
}

export async function deleteInvoiceAction(formData: FormData){
    const { userId } = await auth();

    if(!userId){
        return;
    }

    const id = formData.get('id') as string;
    const status = formData.get('status') as Status;

    const results = await db.delete(Invoices)
        .where(
            and(
                eq(Invoices.id, parseInt(id)),
                eq(Invoices.userId, userId)
            )
        )
    redirect('/dashboard')
};


export async function createPayment(formData: FormData) {
    const headersList = await headers();

    const origin =
        headersList.get("origin") ||
        process.env.APP_URL;

    if (!origin) {
    throw new Error("APP_URL is missing");
    }

    const id = Number(formData.get("id"));

    // Validate invoice ID
    if (!Number.isInteger(id) || id <= 0) {
        throw new Error("Invalid invoice ID");
    }

    // Validate Stripe configuration
    const stripeSecret = process.env.STRIPE_API_SECRET;

    if (!stripeSecret) {
        throw new Error("STRIPE_API_SECRET is missing");
    }

    if (!origin) {
        throw new Error("Application URL is not configured");
    }

    const stripe = new Stripe(stripeSecret);

    // Retrieve invoice
    const [result] = await db.select({
        status: Invoices.status,
        amount: Invoices.amount,
        description: Invoices.description,
    })
    .from(Invoices)
    .where(eq(Invoices.id, id))
    .limit(1);

    if (!result) {
        throw new Error("Invoice not found");
    }

    if (result.status !== "open") {
        throw new Error("This invoice is not available for payment");
    }

    // Your database stores amounts in Rand.
    // Stripe expects amounts in cents.
    const amountInCents = Math.round(
        Number(result.amount) * 100
    );

    if (!Number.isSafeInteger(amountInCents) || amountInCents <= 0) {
        throw new Error("Invalid invoice amount");
    }

    // Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
        line_items: [
            {
                price_data: {
                    currency: "zar",
                    product_data: {
                        name: `Invoice #${id}`,
                        description: result.description,
                    },
                    unit_amount: amountInCents,
                },
                quantity: 1,
            },
        ],
        mode: "payment",

        success_url:
            `${origin}/invoices/${id}/payment?status=success&session_id={CHECKOUT_SESSION_ID}`,

        cancel_url:
            `${origin}/invoices/${id}/payment?status=canceled`,
    });

    if (!session.url) {
        throw new Error("Stripe Checkout URL was not generated");
    }

    redirect(session.url);
}
