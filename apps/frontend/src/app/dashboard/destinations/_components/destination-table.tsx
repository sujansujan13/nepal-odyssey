"use client";

import React from "react";
import Link from "next/link";
import {
  TableContainer,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableEmpty,
  TableSkeleton,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui";
import { MapPin, Plus } from "lucide-react";
import type { IDestination } from "@starter/types";
import { DestinationTableRow } from "./destination-table-row";

interface DestinationTableProps {
  destinations: IDestination[];
  countriesMap: Record<string, string>;
  isLoading: boolean;
  searchTerm: string;
  page: number;
  pageSize: number;
  isSelected: (id: string) => boolean;
  toggleSelect: (item: IDestination) => void;
  toggleSelectAll: (items: IDestination[]) => void;
  isAllSelected: (items: IDestination[]) => boolean;
  isPartiallySelected: (items: IDestination[]) => boolean;
  onDeleteSingle: (id: string, name: string) => void;
}

export function DestinationTable({
  destinations,
  countriesMap,
  isLoading,
  searchTerm,
  page,
  pageSize,
  isSelected,
  toggleSelect,
  toggleSelectAll,
  isAllSelected,
  isPartiallySelected,
  onDeleteSingle,
}: DestinationTableProps) {
  return (
    <TableContainer>
      <Table>
        <TableHeader>
          <TableRow>
            {/* Checkbox Column */}
            <TableHead className="w-12 px-3 text-center">
              <Checkbox
                checked={isAllSelected(destinations)}
                indeterminate={isPartiallySelected(destinations)}
                onChange={() => toggleSelectAll(destinations)}
                aria-label="Select all destinations on current page"
              />
            </TableHead>

            {/* Serial Number (SN) */}
            <TableHead className="w-14 text-center">SN</TableHead>

            {/* Main Columns */}
            <TableHead className="w-full min-w-[280px]">Destination Dossier</TableHead>
            <TableHead className="w-36 whitespace-nowrap">Country</TableHead>
            <TableHead className="w-24 text-center whitespace-nowrap">Order</TableHead>
            <TableHead className="w-36 whitespace-nowrap">Status</TableHead>
            <TableHead className="w-28 text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {isLoading ? (
            <TableSkeleton columns={7} rows={5} />
          ) : destinations.length === 0 ? (
            <TableEmpty
              colSpan={7}
              icon={MapPin}
              title={searchTerm ? "No matching destinations found" : "No destinations published yet"}
              description={
                searchTerm
                  ? `Search returned zero destinations for "${searchTerm}". Try a different keyword.`
                  : "Create your first Himalayan geographical destination or region to populate the catalog."
              }
              action={
                !searchTerm ? (
                  <Link
                    href="/dashboard/destinations/create"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500 text-zinc-950 font-bold text-xs hover:bg-amber-400 transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Create Destination</span>
                  </Link>
                ) : undefined
              }
            />
          ) : (
            destinations.map((destination, index) => {
              const rowSelected = isSelected(destination.id);
              const serialNumber = (page - 1) * pageSize + index + 1;

              const rawCountryId =
                typeof destination.countryId === "object"
                  ? (destination.countryId as any)?.id || (destination.countryId as any)?._id
                  : destination.countryId;

              const countryName =
                (destination as any).country?.name ||
                (typeof destination.countryId === "object" ? (destination.countryId as any)?.name : undefined) ||
                (rawCountryId ? countriesMap[rawCountryId] : undefined);

              return (
                <DestinationTableRow
                  key={destination.id}
                  destination={destination}
                  countryName={countryName}
                  serialNumber={serialNumber}
                  isSelected={rowSelected}
                  onToggleSelect={() => toggleSelect(destination)}
                  onDelete={onDeleteSingle}
                />
              );
            })
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
