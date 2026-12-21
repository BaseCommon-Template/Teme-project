import {
  Component,
  OnInit,
  inject,
  signal,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import Swal from 'sweetalert2';
import {
  UserManagementService,
  UserRoleOption,
} from '../../../core/services/user-management';
import { StateService } from '../../../services/state.service';
import { PasswordService, PasswordValidationCheck } from '../../../services/password.service';
import { CryptoHelper } from '../../../helpers/crypto-helper';

export interface StateOption {
  state_cd: number;
  state_name: string;
}

export interface DistrictOption {
  district_cd: number;
  district_name: string;
}

export interface BulkUserRow {
  rowKey: number;
  roleId: string;
  organisation: string;
  stateCd: string;
  districtCd: string;
  districts: DistrictOption[];
  loadingDistricts: boolean;
  userId: string;
  userName: string;
  email: string;
  phone: string;
  designation: string;
  rank: string;
  password: string;
  showPassword: boolean;
  showPasswordRules: boolean;
}

@Component({
  selector: 'app-add-users-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './add-users-modal.html',
  styleUrl: './add-users-modal.css',
})
export class AddUsersModal implements OnInit {
  private readonly userService = inject(UserManagementService);
  private readonly stateService = inject(StateService);
  private readonly passwordService = inject(PasswordService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  roleOptions: UserRoleOption[] = [];
  statesList: StateOption[] = [];
  organisationOptions: string[] = ['State/UT', 'Central', 'Agency', 'Other'];

  readonly isSaving = signal<boolean>(false);
  submitted = false;
  private rowCounter = 1;
  userRows: BulkUserRow[] = [this.createEmptyRow()];

  ngOnInit(): void {
    this.loadRoles();
    this.loadStates();
  }

  loadRoles(): void {
    this.userService.getAllRoles().subscribe({
      next: (res: any) => {
        try {
          const data = this.parseApiData(res);
          const roles = this.extractArray(data);
          this.roleOptions = roles
            .filter((role: any) => {
              const isActive =
                role.IsActive ??
                role.isActive ??
                role.isactive ??
                role.is_active ??
                role.Active ??
                role.active ??
                true;
              return this.toBoolean(isActive);
            })
            .map((role: any) => ({
              roleid: Number(role.RoleId ?? role.roleid ?? role.roleId ?? 0),
              rolename: String(role.RoleName ?? role.rolename ?? role.roleName ?? role.name ?? ''),
              isactive: true,
            }))
            .filter((role: UserRoleOption) => role.roleid > 0 && !!role.rolename);
          this.cdr.detectChanges();
        } catch (err) {
          console.error('Failed to parse Roles response:', err);
          this.roleOptions = [];
        }
      },
      error: (err: any) => {
        console.error('Role API Error:', err);
        this.roleOptions = [];
      },
    });
  }

  loadStates(): void {
    this.stateService.getAllState(1, 1000).subscribe({
      next: (res: any) => {
        try {
          const data = this.parseApiData(res);
          const records = this.extractArray(data);
          this.statesList = records
            .map((item: any) => {
              const s = item.State || item;
              return {
                state_cd: Number(s.StateCd ?? s.state_cd ?? 0),
                state_name: String(s.StateName ?? s.state_name ?? ''),
              };
            })
            .filter((s: StateOption) => s.state_cd > 0 && !!s.state_name);
          this.cdr.detectChanges();
        } catch (err) {
          console.error('Failed to parse States response:', err);
          this.statesList = [];
        }
      },
      error: (err: any) => {
        console.error('States API Error:', err);
        this.statesList = [];
      },
    });
  }

  goBack(): void {
    if (this.isSaving()) return;
    void this.router.navigate(['/masters/usersmanagement']);
  }

  createEmptyRow(): BulkUserRow {
    return {
      rowKey: this.rowCounter++,
      roleId: '',
      organisation: '',
      stateCd: '',
      districtCd: '',
      districts: [],
      loadingDistricts: false,
      userId: '',
      userName: '',
      email: '',
      phone: '',
      designation: '',
      rank: '',
      password: '',
      showPassword: false,
      showPasswordRules: false,
    };
  }

  addMoreRow(): void {
    this.userRows = [...this.userRows, this.createEmptyRow()];
  }

  removeRow(index: number): void {
    if (this.userRows.length <= 1) return;
    this.userRows = this.userRows.filter((_, i) => i !== index);
  }

  isStateUtSelected(row: BulkUserRow): boolean {
    return row.organisation === 'State/UT';
  }

  hasAnyStateUtRow(): boolean {
    return this.userRows.some((r) => this.isStateUtSelected(r));
  }

  hasAnyStateSelectedRow(): boolean {
    return this.userRows.some((r) => this.isStateUtSelected(r) && !!r.stateCd);
  }

  onOrganisationChange(row: BulkUserRow): void {
    if (!this.isStateUtSelected(row)) {
      row.stateCd = '';
      row.districtCd = '';
      row.districts = [];
      row.loadingDistricts = false;
    }
  }

  onStateChange(row: BulkUserRow): void {
    row.districtCd = '';
    row.districts = [];

    if (!row.stateCd) {
      return;
    }

    const stateCode = Number(row.stateCd);
    row.loadingDistricts = true;

    this.stateService.getDistrictsByStateCode(stateCode, 1, 1000).subscribe({
      next: (res: any) => {
        try {
          const data = this.parseApiData(res);
          const records = this.extractArray(data);
          row.districts = records
            .map((d: any) => ({
              district_cd: Number(d.district_cd ?? d.DistrictCd ?? 0),
              district_name: String(d.district_name ?? d.DistrictName ?? ''),
            }))
            .filter((d: DistrictOption) => d.district_cd > 0 && !!d.district_name);
        } catch (err) {
          console.error('Failed to parse Districts response:', err);
          row.districts = [];
        } finally {
          row.loadingDistricts = false;
          this.cdr.detectChanges();
        }
      },
      error: (err: any) => {
        console.error('GetDistrictsByStateCode API Error:', err);
        row.districts = [];
        row.loadingDistricts = false;
        this.cdr.detectChanges();
      },
    });
  }

  toggleRowPassword(row: BulkUserRow): void {
    row.showPassword = !row.showPassword;
  }

  toggleRowPasswordRules(row: BulkUserRow): void {
    row.showPasswordRules = !row.showPasswordRules;
  }

  getPasswordChecks(row: BulkUserRow): PasswordValidationCheck[] {
    const pwd = row.password || '';
    const checks = this.passwordService.validatePassword(pwd, {
      username: row.userName,
      userId: row.userId,
    }).checks;
    if (!pwd) {
      return checks.map((c) => ({ ...c, passed: false }));
    }
    return checks;
  }

  isEmailValid(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }

  isPhoneValid(phone: string): boolean {
    return !phone.trim() || /^[0-9]{10}$/.test(phone.trim());
  }

  getPasswordErrors(row: BulkUserRow): string[] {
    const password = (row.password ?? '').trim();
    if (!password) {
      return ['Password is required.'];
    }
    return this.passwordService.validatePassword(password, {
      username: row.userName,
      userId: row.userId,
    }).errors;
  }

  isPasswordValid(row: BulkUserRow): boolean {
    const password = (row.password ?? '').trim();
    if (!password) return false;
    return this.passwordService.isValid(password, {
      username: row.userName,
      userId: row.userId,
    });
  }

  isRowValid(row: BulkUserRow): boolean {
    const userId = row.userId.trim();
    const userName = row.userName.trim();
    const email = row.email.trim();
    const designation = row.designation.trim();

    return (
      Boolean(row.roleId) &&
      Boolean(row.organisation) &&
      Boolean(userId) &&
      /^[A-Za-z0-9@_-]+$/.test(userId) &&
      Boolean(userName) &&
      this.isEmailValid(email) &&
      this.isPhoneValid(row.phone) &&
      Boolean(designation) &&
      this.isPasswordValid(row)
    );
  }

  saveBulkUsers(): void {
    this.submitted = true;

    const invalidRowIndex = this.userRows.findIndex((r) => !this.isRowValid(r));
    if (invalidRowIndex !== -1) {
      const invalidRow = this.userRows[invalidRowIndex];
      const pwdErrors = !this.isPasswordValid(invalidRow)
        ? ` Password: ${this.getPasswordErrors(invalidRow).join(' ')}`
        : '';
      Swal.fire({
        icon: 'warning',
        title: 'Validation Error',
        text: `Please fill all required fields correctly in Row ${invalidRowIndex + 1} (Role, Organisation, User ID, User Name, valid Email, Designation, valid Password).${pwdErrors}`,
      });
      return;
    }

    this.isSaving.set(true);

    const requests = this.userRows.map((row, idx) => {
      const selectedState = this.statesList.find(
        (s) => Number(s.state_cd) === Number(row.stateCd),
      );
      const selectedDistrict = row.districts.find(
        (d) => Number(d.district_cd) === Number(row.districtCd),
      );

      const isStateUser = this.isStateUtSelected(row) && Boolean(selectedState);

      const payload: any = {
        id: '',
        userId: row.userId.trim(),
        userName: row.userName.trim(),
        password: row.password.trim(),
        contact: {
          mobileNo: row.phone.trim(),
          countryCode: 91,
          emailId: row.email.trim(),
        },
        roles: [{ role_id: Number(row.roleId) }],
        isActive: true,
        mfaVerified: false,
        designation: row.designation.trim(),
        rank: row.rank.trim(),
        organisation: row.organisation
          ? {
              organisation_name: row.organisation,
            }
          : null,
        organisation_type: isStateUser
          ? {
              organisation_type_name: 'State/UT',
              state_cd: Number(selectedState!.state_cd),
              state_name: selectedState!.state_name,
            }
          : null,
        is_state_user: isStateUser,
        state_cd: isStateUser ? Number(selectedState!.state_cd) : null,
        state_name: isStateUser ? selectedState!.state_name : null,
        district_cd:
          isStateUser && selectedDistrict ? Number(selectedDistrict.district_cd) : null,
        district_name: isStateUser && selectedDistrict ? selectedDistrict.district_name : null,
      };

      return this.userService.addOrUpdateUser(payload).pipe(
        map((res: any) => ({
          rowNumber: idx + 1,
          userId: row.userId.trim(),
          ok: Number(res?.code ?? res?.Code ?? 200) === 200 || res?.success === true,
          message: String(res?.message ?? res?.Message ?? ''),
        })),
        catchError((err: any) =>
          of({
            rowNumber: idx + 1,
            userId: row.userId.trim(),
            ok: false,
            message:
              err?.error?.message || err?.error?.Message || err?.message || 'Failed to create user',
          }),
        ),
      );
    });

    forkJoin(requests).subscribe((results) => {
      this.isSaving.set(false);
      const failed = results.filter((r) => !r.ok);

      if (failed.length === 0) {
        Swal.fire({
          icon: 'success',
          title: 'Users Created',
          text: `${results.length} user(s) created successfully.`,
          timer: 2000,
          showConfirmButton: false,
        }).then(() => {
          void this.router.navigate(['/masters/usersmanagement']);
        });
      } else {
        const errorSummary = failed
          .map((f) => `Row ${f.rowNumber} (${f.userId}): ${f.message || 'Failed'}`)
          .join('\n');
        Swal.fire({
          icon: failed.length === results.length ? 'error' : 'warning',
          title:
            failed.length === results.length ? 'Failed to Create Users' : 'Partially Created',
          text: errorSummary,
        });
      }
    });
  }

  private parseApiData(res: any): any {
    let data = res?.data ?? res;
    if (typeof data === 'string') {
      try {
        const decrypted = CryptoHelper.decrypt(data);
        data = typeof decrypted === 'string' ? JSON.parse(decrypted) : decrypted;
      } catch {
        // fallback to raw
      }
    }
    return data;
  }

  private extractArray(data: any): any[] {
    if (Array.isArray(data)) return data;
    if (!data || typeof data !== 'object') return [];
    if (Array.isArray(data.records)) return data.records;
    if (Array.isArray(data.data)) return data.data;
    if (Array.isArray(data.result)) return data.result;
    if (Array.isArray(data.roles)) return data.roles;
    return [];
  }

  private toBoolean(val: any): boolean {
    if (typeof val === 'boolean') return val;
    if (typeof val === 'number') return val === 1;
    if (typeof val === 'string') return ['true', '1', 'y', 'yes'].includes(val.toLowerCase());
    return false;
  }
}
