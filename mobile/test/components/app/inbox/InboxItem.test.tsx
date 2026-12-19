import React from "react";
import { render, fireEvent } from "@testing-library/react-native";

import InboxItem from "@/components/app/(tab)/inbox/InboxItem";
import { useAcceptInvite, useDeclinedInvite } from "@/api/user/user";
import { formatInviteTime } from "@/utils/calculate";
import type { InboxInvite } from "@/types/data";

// ─── Mocks ───────────────────────────────────────────────────────────────────

jest.mock("@/components/avatar/UserProfile", () => {
  const { View } =
    jest.requireActual<typeof import("react-native")>("react-native");
  return {
    UserProfile: ({
      avatar_seed,
      url,
    }: {
      avatar_seed: string;
      url?: string | null;
    }) => (
      <View
        testID="user-profile"
        accessibilityLabel={JSON.stringify({ avatar_seed, url })}
      />
    ),
  };
});

jest.mock("@/utils/calculate", () => ({
  formatInviteTime: jest.fn(),
}));

jest.mock("@/api/user/user", () => ({
  useAcceptInvite: jest.fn(),
  useDeclinedInvite: jest.fn(),
}));

const mockedUseAcceptInvite = jest.mocked(useAcceptInvite);
const mockedUseDeclinedInvite = jest.mocked(useDeclinedInvite);
const mockedFormatInviteTime = jest.mocked(formatInviteTime);

const makeInvite = (overrides: Partial<InboxInvite> = {}): InboxInvite => ({
  inbox_id: 10,
  p_id: 20,
  project_name: "SamePoint App",
  user_send_invite_name: "Alice",
  user_send_invite_seed: "seed-alice",
  user_send_invite_profile_url: "https://example.com/alice.png",
  position: "Backend Developer",
  status: "pending",
  create_at: new Date("2026-01-15T10:00:00.000Z"),
  ...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("InboxItem", () => {
  let mockAcceptMutate: jest.Mock;
  let mockDeclineMutate: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockAcceptMutate = jest.fn();
    mockDeclineMutate = jest.fn();

    mockedUseAcceptInvite.mockReturnValue({
      mutate: mockAcceptMutate,
    } as never);
    mockedUseDeclinedInvite.mockReturnValue({
      mutate: mockDeclineMutate,
    } as never);
    mockedFormatInviteTime.mockReturnValue("Just now");
  });

  it("renders invite details, UserProfile, formatted time, and action buttons for a pending invite", async () => {
    const item = makeInvite();
    const { getByText, getByTestId, queryByText } = await render(
      <InboxItem item={item} />,
    );

    expect(mockedFormatInviteTime).toHaveBeenCalledWith(item.create_at);
    expect(getByText("Alice invited you to join")).toBeTruthy();
    expect(getByText("SamePoint App")).toBeTruthy();
    expect(getByText("Role: Backend Developer")).toBeTruthy();

    const timeText = getByText("Just now");
    expect(timeText.props.className).toContain("text-blue-500");

    expect(getByTestId("user-profile").props.accessibilityLabel).toBe(
      JSON.stringify({
        avatar_seed: "seed-alice",
        url: "https://example.com/alice.png",
      }),
    );

    expect(getByText("Accpet")).toBeTruthy();
    expect(getByText("Decline")).toBeTruthy();
    expect(queryByText("Accepted")).toBeNull();
    expect(queryByText("Declined")).toBeNull();
  });

  it("renders Accepted status and hides action buttons when status is accepted", async () => {
    const item = makeInvite({
      status: "accepted",
      user_send_invite_profile_url: null,
    });
    const { getByText, queryByText, getByTestId } = await render(
      <InboxItem item={item} />,
    );

    expect(getByText("Accepted")).toBeTruthy();
    expect(getByText("Just now").props.className).toContain(
      "text-foreground-secondary font-medium",
    );
    expect(queryByText("Accpet")).toBeNull();
    expect(queryByText("Decline")).toBeNull();
    expect(queryByText("Declined")).toBeNull();
    expect(getByTestId("user-profile").props.accessibilityLabel).toBe(
      JSON.stringify({
        avatar_seed: "seed-alice",
        url: null,
      }),
    );
  });

  it("renders Declined status and hides action buttons when status is declined", async () => {
    const item = makeInvite({ status: "declined" });
    const { getByText, queryByText } = await render(<InboxItem item={item} />);

    expect(getByText("Declined")).toBeTruthy();
    expect(getByText("Just now").props.className).toContain(
      "text-foreground-secondary font-medium",
    );
    expect(queryByText("Accpet")).toBeNull();
    expect(queryByText("Decline")).toBeNull();
    expect(queryByText("Accepted")).toBeNull();
  });

  it("calls acceptInvite and updates status to Accepted when Accept button is pressed", async () => {
    const item = makeInvite({ inbox_id: 42, position: "Designer" });
    const { getByText, queryByText } = await render(<InboxItem item={item} />);

    await fireEvent.press(getByText("Accpet"));

    expect(mockAcceptMutate).toHaveBeenCalledTimes(1);
    expect(mockAcceptMutate).toHaveBeenCalledWith({
      inbox_id: 42,
      position: "Designer",
    });
    expect(mockDeclineMutate).not.toHaveBeenCalled();

    expect(getByText("Accepted")).toBeTruthy();
    expect(queryByText("Accpet")).toBeNull();
    expect(queryByText("Decline")).toBeNull();
    expect(getByText("Just now").props.className).toContain(
      "text-foreground-secondary font-medium",
    );
  });

  it("calls declineInvite and updates status to Declined when Decline button is pressed", async () => {
    const item = makeInvite({ inbox_id: 99 });
    const { getByText, queryByText } = await render(<InboxItem item={item} />);

    await fireEvent.press(getByText("Decline"));

    expect(mockDeclineMutate).toHaveBeenCalledTimes(1);
    expect(mockDeclineMutate).toHaveBeenCalledWith({
      inbox_id: 99,
    });
    expect(mockAcceptMutate).not.toHaveBeenCalled();

    expect(getByText("Declined")).toBeTruthy();
    expect(queryByText("Accpet")).toBeNull();
    expect(queryByText("Decline")).toBeNull();
    expect(getByText("Just now").props.className).toContain(
      "text-foreground-secondary font-medium",
    );
  });
});
