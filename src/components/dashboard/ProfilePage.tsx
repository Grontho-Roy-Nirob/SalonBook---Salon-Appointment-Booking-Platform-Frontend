"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import type { ProfileData } from "@/types/user";

export default function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userId, setUserId] = useState("");

  const [savedUser, setSavedUser] = useState<ProfileData>({
    name: "",
    email: "",
    phone: "",
    image: "",
  });

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [image, setImage] = useState("");

  const [imageMode, setImageMode] = useState<"upload" | "url">("upload");
  const [imageUrl, setImageUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [fileKey, setFileKey] = useState(0);

  // Load profile using GET API
  useEffect(() => {
    async function loadProfile() {
      try {
        const session = await authClient.getSession();
        const sessionUser = session.data?.user;
        const id = sessionUser?.id;

        if (!id) {
          toast.error("Please sign in to view your profile.");
          return;
        }

        setUserId(id);

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/profile/${id}`,
        );

        if (!response.ok) {
          throw new Error("Could not load your profile.");
        }

        const user = await response.json();

        if (!user) {
          throw new Error("Profile not found.");
        }

        const profile: ProfileData = {
          name: user.name || "",
          email: user.email || "",
          phone: sessionUser?.phoneNumber || user.phone || "",
          image: user.image || "",
        };

        setSavedUser(profile);
        setName(profile.name);
        setEmail(profile.email);
        setPhone(profile.phone);
        setImage(profile.image);
      } catch (error) {
        console.error("Profile loading error:", error);

        toast.error(
          error instanceof Error
            ? error.message
            : "Could not load your profile.",
        );
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  const initial = name.trim().charAt(0).toUpperCase() || "U";

  // Validate image file
  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) {
      setFile(null);
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(selectedFile.type)) {
      toast.error("Only JPG, PNG and WEBP images are allowed.");
      setFile(null);
      setFileKey((key) => key + 1);
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5 MB.");
      setFile(null);
      setFileKey((key) => key + 1);
      return;
    }

    setFile(selectedFile);
  }

  // Cancel changes
  function handleCancel() {
    setName(savedUser.name);
    setEmail(savedUser.email);
    setPhone(savedUser.phone);
    setImage(savedUser.image);

    setImageUrl("");
    setFile(null);
    setImageMode("upload");

    setFileKey((key) => key + 1);
  }

  // Save profile using PATCH API
  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const updatedName = name.trim();
    const updatedEmail = email.trim();
    const updatedPhone = phone.trim();

    // The browser checks required name/email, name length, email format,
    // and image URL format. Phone needs a Bangladesh-specific check.
    if (updatedPhone) {
      const cleanPhone = updatedPhone.replace(/[\s-]/g, "");
      const phonePattern = /^(01[3-9]\d{8}|\+8801[3-9]\d{8})$/;

      if (!phonePattern.test(cleanPhone)) {
        toast.error("Please enter a valid Bangladeshi phone number.");
        return;
      }
    }

    if (!userId) {
      toast.error("Please sign in again.");
      return;
    }

    setSaving(true);

    try {
      let updatedImage = image;

      // Upload image to ImageBB through API route
      if (imageMode === "upload" && file) {
        const imageData = new FormData();
        imageData.append("file", file);

        const uploadResponse = await fetch("/api/upload-image", {
          method: "POST",
          body: imageData,
        });

        const uploadResult = await uploadResponse.json();

        if (!uploadResponse.ok || !uploadResult.url) {
          throw new Error(uploadResult.message || "Image upload failed.");
        }

        updatedImage = uploadResult.url;
      }

      // Use image URL
      else if (imageMode === "url" && imageUrl.trim()) {
        updatedImage = imageUrl.trim();
      }

      // Update profile using Express PATCH API
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/profile/${userId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: updatedName,
            email: updatedEmail,
            phone: updatedPhone,
            image: updatedImage,
          }),
        },
      );

      if (!response.ok) {
        throw new Error("Profile update failed.");
      }

      // Keep the Better Auth user document and session in sync with the phone number
      const { error: authError } = await authClient.updateUser({
        phoneNumber: updatedPhone,
      });

      if (authError) {
        throw new Error(authError.message || "Phone number update failed.");
      }

      const updatedProfile: ProfileData = {
        name: updatedName,
        email: updatedEmail,
        phone: updatedPhone,
        image: updatedImage,
      };

      // Update local state without refreshing the page
      setSavedUser(updatedProfile);

      setName(updatedName);
      setEmail(updatedEmail);
      setPhone(updatedPhone);
      setImage(updatedImage);

      setFile(null);
      setImageUrl("");
      setImageMode("upload");
      setFileKey((key) => key + 1);

      toast.success("Profile updated successfully.");
    } catch (error) {
      console.error("Profile update error:", error);

      toast.error(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-[900px] px-6 py-5 sm:px-8">
        <p className="text-[14px] text-[#6F5F51]">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[900px] px-6 py-5 sm:px-8">
      <h1 className="font-heading text-[30px] leading-tight font-bold text-[#3A2F26] sm:text-[34px]">
        My Profile
      </h1>

      <p className="mt-1 text-[14px] text-[#6F5F51]">
        Update your personal details. Admins use this same page.
      </p>

      <div className="mt-4 rounded-[18px] border border-[#E6DAC6] bg-[#FFFDF9] p-5 sm:p-6">
        <form onSubmit={handleSave}>
          {/* Profile image */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Avatar className="size-[72px] border-0 after:hidden">
              {image ? <AvatarImage src={image} alt={name} /> : null}

              <AvatarFallback className="bg-[#EADCC6] font-heading text-[30px] font-semibold text-[#3A2F26]">
                {initial}
              </AvatarFallback>
            </Avatar>

            <div>
              <p className="text-[15px] font-semibold text-[#3A2F26]">
                Profile image
              </p>

              <div className="mt-2 flex flex-wrap gap-2.5">
                <Button
                  type="button"
                  onClick={() => setImageMode("upload")}
                  className={
                    imageMode === "upload"
                      ? "h-9 rounded-full bg-[#7A5C3E] px-5 text-[14px] font-semibold text-[#FFFDF9] hover:bg-[#684D34]"
                      : "h-9 rounded-full border border-[#C4A987] bg-transparent px-5 text-[14px] font-semibold text-[#3A2F26] hover:bg-[#F8F4EE]"
                  }
                >
                  Upload image
                </Button>

                <Button
                  type="button"
                  onClick={() => setImageMode("url")}
                  className={
                    imageMode === "url"
                      ? "h-9 rounded-full bg-[#7A5C3E] px-5 text-[14px] font-semibold text-[#FFFDF9] hover:bg-[#684D34]"
                      : "h-9 rounded-full border border-[#C4A987] bg-transparent px-5 text-[14px] font-semibold text-[#3A2F26] hover:bg-[#F8F4EE]"
                  }
                >
                  Image URL
                </Button>
              </div>
            </div>
          </div>

          {/* Image upload */}
          {imageMode === "upload" && (
            <div className="mt-4">
              <label
                htmlFor="profile-file"
                className="block text-[14px] font-semibold text-[#3A2F26]"
              >
                Choose a new image
              </label>

              <div className="mt-1.5 flex h-[42px] items-center rounded-[12px] border border-[#E6DAC6] bg-white px-3.5">
                <input
                  key={fileKey}
                  id="profile-file"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  disabled={saving}
                  className="w-full text-[13px] text-[#3A2F26]"
                />
              </div>
            </div>
          )}

          {/* Image URL */}
          {imageMode === "url" && (
            <div className="mt-4">
              <label
                htmlFor="image-url"
                className="block text-[14px] font-semibold text-[#3A2F26]"
              >
                Image URL
              </label>

              <Input
                id="image-url"
                type="url"
                placeholder="https://example.com/photo.jpg"
                value={imageUrl}
                pattern="https?://.*"
                title="Please enter a valid image URL starting with http:// or https://."
                onChange={(event) => setImageUrl(event.target.value)}
                disabled={saving}
                className="mt-1.5 h-[42px] rounded-[12px] border-[#E6DAC6] bg-white px-3.5 text-[15px] text-[#3A2F26]"
              />
            </div>
          )}

          {/* Full name */}
          <div className="mt-4">
            <label
              htmlFor="full-name"
              className="block text-[14px] font-semibold text-[#3A2F26]"
            >
              Full name
            </label>

            <Input
              id="full-name"
              name="name"
              type="text"
              value={name}
              required
              minLength={2}
              onChange={(event) => setName(event.target.value)}
              disabled={saving}
              className="mt-1.5 h-[42px] rounded-[12px] border-[#E6DAC6] bg-white px-3.5 text-[15px] text-[#3A2F26]"
            />
          </div>

          {/* Email */}
          <div className="mt-4">
            <label
              htmlFor="email"
              className="block text-[14px] font-semibold text-[#3A2F26]"
            >
              Email
            </label>

            <Input
              id="email"
              name="email"
              type="email"
              value={email}
              required
              onChange={(event) => setEmail(event.target.value)}
              disabled={saving}
              className="mt-1.5 h-[42px] rounded-[12px] border-[#E6DAC6] bg-white px-3.5 text-[15px] text-[#3A2F26]"
            />
          </div>

          {/* Phone number */}
          <div className="mt-4">
            <label
              htmlFor="phone"
              className="block text-[14px] font-semibold text-[#3A2F26]"
            >
              Phone number
            </label>

            <Input
              id="phone"
              name="phone"
              type="tel"
              placeholder="+8801XXXXXXXXX"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              disabled={saving}
              className="mt-1.5 h-[42px] rounded-[12px] border-[#E6DAC6] bg-white px-3.5 text-[15px] text-[#3A2F26]"
            />
          </div>

          {/* Save and Cancel */}
          <div className="mt-5 flex flex-wrap gap-3">
            <Button
              type="submit"
              disabled={saving}
              className="h-[44px] rounded-[12px] bg-[#7A5C3E] px-6 text-[15px] font-semibold text-[#FFFDF9] hover:bg-[#684D34]"
            >
              {saving ? "Saving..." : "Save Changes"}
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={saving}
              className="h-[44px] rounded-[12px] border-[#C4A987] bg-transparent px-6 text-[15px] font-semibold text-[#3A2F26] hover:bg-[#F8F4EE]"
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}