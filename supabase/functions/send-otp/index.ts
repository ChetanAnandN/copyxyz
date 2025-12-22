import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { Resend } from "https://esm.sh/resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Simple hash function for OTP (using Web Crypto API)
async function hashOTP(otp: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(otp + Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"));
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

// Generate 6-digit OTP
function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { action, email, otp, fullName, role } = await req.json();

    if (action === "send") {
      // Generate OTP
      const generatedOTP = generateOTP();
      const otpHash = await hashOTP(generatedOTP);
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

      console.log(`Generating OTP for ${email}`);

      // Delete any existing OTP for this email
      await supabase
        .from("otp_verifications")
        .delete()
        .eq("email", email);

      // Store hashed OTP
      const { error: insertError } = await supabase
        .from("otp_verifications")
        .insert({
          email,
          otp_hash: otpHash,
          expires_at: expiresAt.toISOString(),
          attempts: 0,
        });

      if (insertError) {
        console.error("Error storing OTP:", insertError);
        throw new Error("Failed to generate verification code");
      }

      // Send email
      const { error: emailError } = await resend.emails.send({
        from: "PhishGuard <onboarding@resend.dev>",
        to: [email],
        subject: "Your Verification Code - PhishGuard",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #4f46e5; margin: 0;">🛡️ PhishGuard</h1>
              <p style="color: #6b7280; margin-top: 5px;">Cybersecurity Awareness Platform</p>
            </div>
            <div style="background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); border-radius: 12px; padding: 30px; text-align: center;">
              <p style="color: #ffffff; margin: 0 0 20px 0; font-size: 16px;">Your verification code is:</p>
              <div style="background: #ffffff; border-radius: 8px; padding: 20px; display: inline-block;">
                <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #4f46e5;">${generatedOTP}</span>
              </div>
              <p style="color: #e0e7ff; margin: 20px 0 0 0; font-size: 14px;">This code expires in 5 minutes.</p>
            </div>
            <div style="margin-top: 30px; padding: 20px; background: #f3f4f6; border-radius: 8px;">
              <p style="color: #6b7280; margin: 0; font-size: 14px;">
                <strong>Security Tip:</strong> Never share this code with anyone. PhishGuard will never ask for your verification code via phone or email.
              </p>
            </div>
            <p style="color: #9ca3af; font-size: 12px; text-align: center; margin-top: 20px;">
              If you didn't request this code, please ignore this email.
            </p>
          </div>
        `,
      });

      if (emailError) {
        console.error("Error sending email:", emailError);
        throw new Error("Failed to send verification email");
      }

      console.log(`OTP sent successfully to ${email}`);

      return new Response(
        JSON.stringify({ success: true, message: "Verification code sent" }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    if (action === "verify") {
      console.log(`Verifying OTP for ${email}`);

      // Get OTP record
      const { data: otpRecord, error: fetchError } = await supabase
        .from("otp_verifications")
        .select("*")
        .eq("email", email)
        .maybeSingle();

      if (fetchError) {
        console.error("Error fetching OTP:", fetchError);
        throw new Error("Verification failed");
      }

      if (!otpRecord) {
        return new Response(
          JSON.stringify({ success: false, error: "No verification code found. Please request a new one." }),
          { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }

      // Check expiry
      if (new Date(otpRecord.expires_at) < new Date()) {
        await supabase.from("otp_verifications").delete().eq("email", email);
        return new Response(
          JSON.stringify({ success: false, error: "Verification code expired. Please request a new one." }),
          { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }

      // Check attempts
      if (otpRecord.attempts >= 3) {
        await supabase.from("otp_verifications").delete().eq("email", email);
        return new Response(
          JSON.stringify({ success: false, error: "Too many attempts. Please request a new code." }),
          { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }

      // Verify OTP hash
      const providedHash = await hashOTP(otp);
      if (providedHash !== otpRecord.otp_hash) {
        // Increment attempts
        await supabase
          .from("otp_verifications")
          .update({ attempts: otpRecord.attempts + 1 })
          .eq("email", email);

        const remainingAttempts = 2 - otpRecord.attempts;
        return new Response(
          JSON.stringify({ 
            success: false, 
            error: `Invalid code. ${remainingAttempts > 0 ? `${remainingAttempts} attempt(s) remaining.` : 'No attempts remaining.'}` 
          }),
          { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }

      // OTP verified - delete the record
      await supabase.from("otp_verifications").delete().eq("email", email);

      // Check if user exists
      const { data: existingUsers } = await supabase.auth.admin.listUsers();
      const existingUser = existingUsers?.users?.find(u => u.email === email);

      let userId: string;
      let userRole: string = role || "student";
      let isNewUser = false;

      if (existingUser) {
        userId = existingUser.id;
        console.log(`Existing user found: ${userId}`);
        
        // Fetch user role from database
        const { data: roleData } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", userId)
          .maybeSingle();
        
        if (roleData) {
          userRole = roleData.role;
        }
      } else {
        // New user - needs details
        if (!fullName) {
          return new Response(
            JSON.stringify({ 
              success: true, 
              isNewUser: true,
              needsDetails: true,
            }),
            { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
          );
        }

        // Create new user
        const tempPassword = crypto.randomUUID();
        const { data: newUser, error: createError } = await supabase.auth.admin.createUser({
          email: email,
          password: tempPassword,
          email_confirm: true,
          user_metadata: {
            full_name: fullName,
            role: role || "student",
          },
        });

        if (createError) {
          console.error("Error creating user:", createError);
          throw new Error("Failed to create account");
        }

        userId = newUser.user.id;
        userRole = role || "student";
        isNewUser = true;
        console.log(`New user created: ${userId}`);
      }

      // Generate session tokens for the user
      const { data: sessionData, error: sessionError } = await supabase.auth.admin.generateLink({
        type: "magiclink",
        email: email,
        options: {
          redirectTo: `${Deno.env.get("SUPABASE_URL")?.replace('.supabase.co', '.supabase.co')}/auth/v1/callback`,
        }
      });

      if (sessionError) {
        console.error("Error generating session:", sessionError);
        throw new Error("Failed to create session");
      }

      console.log(`User ${email} authenticated successfully with role: ${userRole}`);

      return new Response(
        JSON.stringify({ 
          success: true, 
          isNewUser,
          user: {
            id: userId,
            email: email,
            role: userRole,
          },
          token: sessionData.properties?.hashed_token,
          actionLink: sessionData.properties?.action_link,
        }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    return new Response(
      JSON.stringify({ error: "Invalid action" }),
      { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );

  } catch (error: any) {
    console.error("Error in send-otp function:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Internal server error" }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
});
