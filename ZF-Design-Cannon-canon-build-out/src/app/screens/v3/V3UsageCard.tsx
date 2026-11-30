import {
  Checkbox, DatePicker, Divider, Field, Icon, Inline, InputField, Select, Stack, Text, Tooltip,
} from '@canon';
import { V3OptionCard, toDays } from './v3Shared';
import type { UsageFields } from './v3ProgramModel';

/*  VERSION 3 — the Points Usage Configuration card, shared by both program
    types: Availability (the pending period), Redemption, Expiry.
    `variant="scheduled"` drops the Redemption Window; Availability,
    minimum points and Expiry stay.

    Expiry is per earning only (2026-11-30): the fixed Expiration Date is
    hidden for now and may return, so there is no method choice — ticking
    Points Expiration asks for the period straight away. The model keeps
    `expirationMode` / `expiryDate`; V2 treats every expiry as per earning.  */

export interface V3UsageCardProps {
  form: UsageFields;
  onChange: (patch: Partial<UsageFields>) => void;
  /** 'sale': every group. 'scheduled': no Redemption Window. */
  variant: 'sale' | 'scheduled';
}

/*  V3 adds weeks to the expiry unit. No years (2026-11-30).  */
const unitOptions = [
  { value: 'days', label: 'days' },
  { value: 'weeks', label: 'weeks' },
  { value: 'months', label: 'months' },
];

const pendingUnitOptions = [
  { value: 'days', label: 'days' },
  { value: 'weeks', label: 'weeks' },
];

/*  Redemption Window and Points Expiration are mutually exclusive (as in V2):
    only one can be on. The one that is off is disabled, and says why on hover.  */
const EXPIRY_LOCKED_TIP = 'You can\'t enable Points Expiration while Redemption Window is enabled. Disable Redemption Window to use this option.';
const WINDOW_LOCKED_TIP = 'You can\'t enable Redemption Window while Points Expiration is enabled. Disable Points Expiration to use this option.';
/*  The ⓘ on the four options (Checkbox `info`): a short worked example —
    the description under each option already says what it is.  */
const PENDING_INFO = 'Example: a customer earns 100 points on 1 Oct. With a 15-day pending period, they can redeem them from 16 Oct.';
const MIN_POINTS_INFO = 'Example: with a minimum of 100, a customer with 80 points can\'t redeem yet. Once they reach 100, they can.';
const WINDOW_INFO = 'Example: with a window of 1–31 Dec, a customer\'s 500 points can be redeemed only in December. Points left after 31 Dec are held, not expired.';
const EXPIRY_INFO = 'Example: with points expiring 3 months after they are earned, points earned on 1 Oct are removed on 1 Jan if not redeemed, and can\'t move to another program.';
/*  The ⓘ by "Per-earning expiry" — the description it replaced.  */
const EXPIRE_AFTER_TIP = 'Each batch of points expires on its own, this long after it is earned. Older points are used first (FIFO).';
const EXPIRE_AFTER_TIP_PENDING = 'Each batch of points expires on its own, this long after it becomes available. Older points are used first (FIFO).';

export function V3UsageCard({ form: f, onChange: set, variant }: V3UsageCardProps) {
  /*  V3: a pending period as long as the per-earning expiry means points
      expire before they can be used. Compared in days (weeks 7, months 30).  */
  const pendingTooLong = f.pendingOn
    && f.pointsExpiration
    && Number(f.expiryCount) > 0 && Number(f.pendingCount) > 0
    && toDays(f.pendingCount, f.pendingUnit) >= toDays(f.expiryCount, f.expiryUnit);

  const sale = variant === 'sale';

  return (
          <V3OptionCard title="Points Usage Configuration" icon="hourglass">
            {/*  3a. AVAILABILITY (V3) — the pending period. Both types.  */}
            <Stack gap={8}>
              <Text as="h4" size="body-lg" weight="medium">Availability</Text>

              <Stack gap={8}>
                <Checkbox
                  label="Points Pending Period"
                  description="Newly earned points stay pending before customers can redeem them. Pending points are cancelled if the order is returned."
                  info={PENDING_INFO}
                  selection={f.pendingOn ? 'checked' : 'unchecked'}
                  onSelectionChange={(next) => set({ pendingOn: next === 'checked' })}
                />

                {/*  On: the set period, straight away (no release-method choice).  */}
                {f.pendingOn ? (
                  <Stack gap={2} className="ps-10">
                    <Text as="span" size="body" weight="medium">Available after</Text>
                    <Inline gap={0} className="flex-nowrap">
                      <Stack gap={0} className="w-field-num">
                        <InputField
                          aria-label="Available after"
                          format="numeric"
                          error={pendingTooLong}
                          value={f.pendingCount}
                          onChange={(e) => set({ pendingCount: e.target.value })}
                          className="rounded-e-none"
                        />
                      </Stack>
                      <Stack gap={0} className="w-field-unit shrink-0">
                        <Select
                          className="w-full rounded-s-none border-s-0"
                          value={f.pendingUnit}
                          onChange={(v) => set({ pendingUnit: v })}
                          options={pendingUnitOptions}
                          ariaLabel="Pending period unit"
                        />
                      </Stack>
                    </Inline>
                    {pendingTooLong ? (
                      <Text size="body-sm" tone="danger">
                        Pending period must be shorter than the expiry period, or points will expire before they can be used.
                      </Text>
                    ) : null}
                  </Stack>
                ) : null}
              </Stack>
            </Stack>

            <Divider gap="none" />

            {/*  Redemption — the window is Points per sale only.  */}

            <Stack gap={8}>
              <Text as="h4" size="body-lg" weight="medium">Redemption</Text>

              <Stack gap={8}>
                <Checkbox
                  label="Minimum Points Required for Redemption"
                  description="Customers can redeem loyalty points only if they meet the entered minimum point."
                  info={MIN_POINTS_INFO}
                  selection={f.minPoints ? 'checked' : 'unchecked'}
                  onSelectionChange={(next) => set({ minPoints: next === 'checked' })}
                />

                {f.minPoints ? (
                  <Stack gap={0} className="ps-10">
                    <Stack gap={0} className="w-field-lg shrink-0">
                      <Field label="Minimum Point" required>
                        {({ id, required, describedBy }) => (
                          <InputField
                            id={id}
                            required={required}
                            aria-describedby={describedBy}
                            format="numeric"
                            prefix="Min Points"
                            align="end"
                            value={f.minPointValue}
                            onChange={(e) => set({ minPointValue: e.target.value })}
                          />
                        )}
                      </Field>
                    </Stack>
                  </Stack>
                ) : null}
              </Stack>

              {sale ? (
              <Stack gap={8}>
                <Tooltip content={WINDOW_LOCKED_TIP} enabled={f.pointsExpiration}>
                  <Checkbox
                    label="Redemption Window"
                    description="When customers can start and stop redeeming points."
                    info={WINDOW_INFO}
                    disabled={f.pointsExpiration}
                    selection={f.redemptionStartOn ? 'checked' : 'unchecked'}
                    onSelectionChange={(next) => set({ redemptionStartOn: next === 'checked' })}
                  />
                </Tooltip>

                {f.redemptionStartOn ? (
                  <Stack gap={8} className="ps-10">
                    <Stack gap={0} className="w-field-lg shrink-0">
                      <Field label="Redemption Start Date" required>
                        {({ id, required, describedBy }) => (
                          <DatePicker id={id} required={required} ariaDescribedBy={describedBy} value={f.redemptionStart} onChange={(v) => set({ redemptionStart: v })} />
                        )}
                      </Field>
                    </Stack>
                    <Stack gap={0} className="w-field-lg shrink-0">
                      <Field label="Redemption End Date" required>
                        {({ id, required, describedBy }) => (
                          <DatePicker id={id} required={required} ariaDescribedBy={describedBy} min={f.redemptionStart} value={f.redemptionEnd} onChange={(v) => set({ redemptionEnd: v })} />
                        )}
                      </Field>
                    </Stack>
                  </Stack>
                ) : null}
              </Stack>
              ) : null}
            </Stack>

            <Divider gap="none" />

            <Stack gap={8}>
              <Text as="h4" size="body-lg" weight="medium">Expiry</Text>

              <Stack gap={8}>
                <Tooltip content={EXPIRY_LOCKED_TIP} enabled={f.redemptionStartOn}>
                  <Checkbox
                    label="Points Expiration"
                    description="Enable points expiry that controls how long individual points stay valid in a customer's wallet"
                    info={EXPIRY_INFO}
                    disabled={f.redemptionStartOn}
                    selection={f.pointsExpiration ? 'checked' : 'unchecked'}
                    onSelectionChange={(next) => set({ pointsExpiration: next === 'checked', expirationMode: 'earning' })}
                  />
                </Tooltip>

                {/*  Per earning only, asked for straight away (as in V3): the
                     description is in the ⓘ, "Expire after" is the field's
                     prefix.  */}
                {f.pointsExpiration ? (
                  <Stack gap={2} className="ps-10">
                    <Inline gap={2} align="center" className="flex-nowrap">
                      <Text as="span" size="body" weight="medium">Per-earning expiry</Text>
                      <Tooltip content={f.pendingOn ? EXPIRE_AFTER_TIP_PENDING : EXPIRE_AFTER_TIP} className="inline-flex cursor-help">
                        <Icon name="info" size="md" tone="subtle" />
                      </Tooltip>
                    </Inline>
                    <Inline gap={0} className="flex-nowrap">
                      <Stack gap={0} className="w-field-xs">
                        <InputField
                          aria-label="Points expire after"
                          format="numeric"
                          prefix="Expire after"
                          affix="filled"
                          error={pendingTooLong}
                          value={f.expiryCount}
                          onChange={(e) => set({ expiryCount: e.target.value })}
                          className="rounded-e-none"
                        />
                      </Stack>
                      <Stack gap={0} className="w-field-unit shrink-0">
                        <Select
                          className="w-full rounded-s-none border-s-0"
                          value={f.expiryUnit}
                          onChange={(v) => set({ expiryUnit: v })}
                          options={unitOptions}
                          ariaLabel="Expiry unit"
                        />
                      </Stack>
                    </Inline>
                  </Stack>
                ) : null}
              </Stack>
            </Stack>
          </V3OptionCard>
  );
}
