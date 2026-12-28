import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import emailjs from "https://cdn.jsdelivr.net/npm/@emailjs/browser@4/+esm";

const supabase = createClient(
  "https://rmcmyrxeeqmifuqilyli.supabase.co",
  "sb_publishable_dpWNw7vljcsLJLVFTlOdcg_PgfP4_uw"
);

const enquiryForm = document.getElementById("enquiryForm");

if (enquiryForm) {
  enquiryForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const submitButton = enquiryForm.querySelector(
      'button[type="submit"], input[type="submit"]'
    );

    if (submitButton) submitButton.disabled = true;

    const enquiry = {
      name: document.getElementById("enquiryName").value.trim(),
      company: document.getElementById("enquiryCompany").value.trim(),
      phone: "+91" + document.getElementById("enquiryPhone").value.trim(),
      email: document.getElementById("enquiryEmail").value.trim(),
      product: document.getElementById("enquiryProduct").value.trim(),
      message: document.getElementById("enquiryMessage").value.trim()
    };

    try {
      // STEP 1: SAVE ENQUIRY IN SUPABASE
      const { error } = await supabase
        .from("enquiries")
        .insert({
          ...enquiry,
          status: "New"
        });

      if (error) throw error;

      /// STEP 2: SEND EMAIL USING RESEND
try {
  const { data, error: emailError } =
    await supabase.functions.invoke("bright-responder", {
      body: enquiry
    });

  if (emailError) throw emailError;

  if (data?.success) {
    alert("Enquiry submitted successfully! Email notification sent.");
  } else {
    throw new Error(data?.error || "Email sending failed.");
  }

} catch (emailError) {
  console.error("Resend email notification error:", emailError);

  alert("Enquiry saved successfully, but email notification failed.");
}

      enquiryForm.reset();

    } catch (error) {
      console.error("Supabase enquiry save error:", error);
      alert("Enquiry could not be saved. Please try again.");

    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
}
