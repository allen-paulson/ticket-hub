"use client";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createVenue } from "./actions";

const CITIES = ["Kochi", "Mumbai", "Delhi", "Bangalore"];

export default function OnboardingPage() {
  const cityRef = useRef<string>("Kochi");

  return (
    <div className="flex items-center justify-center min-h-screen bg-muted/30 px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-xl">Set Up Your Venue</CardTitle>
          <p className="text-sm text-muted-foreground">
            Tell us about your venue to get started.
          </p>
        </CardHeader>
        <CardContent>
          <form
            action={async (formData) => {
              formData.set("city", cityRef.current);
              await createVenue(formData);
            }}
            className="space-y-4"
          >
            <div className="space-y-1.5">
              <Label htmlFor="name">Venue Name</Label>
              <Input
                id="name"
                name="name"
                placeholder="e.g. PVR Cinemas"
                required
                className="h-10 rounded"
              />
            </div>

            <div className="space-y-1.5">
              <Label>City</Label>
              <Select
                defaultValue="Kochi"
                onValueChange={(val) => {
                  cityRef.current = val;
                }}
              >
                <SelectTrigger className="!h-10 rounded w-full">
                  <SelectValue placeholder="Select city" />
                </SelectTrigger>
                <SelectContent className="p-1">
                  {CITIES.map((city) => (
                    <SelectItem key={city} value={city} className="min-h-8">
                      {city}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                name="address"
                placeholder="Full venue address"
                required
                className="h-10 rounded"
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-primary text-primary-foreground rounded"
              size={"lg"}
            >
              Create Venue
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
