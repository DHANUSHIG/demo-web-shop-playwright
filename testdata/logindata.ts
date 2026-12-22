import { config } from '../config/ConfigReader';

export interface LoginDataRecord {
    scenario: string;
    Email: string;
    Password: string;
    expectedResult: "Pass" | "Fail";
}

export const Logindata: LoginDataRecord[] = [
    {
        scenario: "Valid credentials",
        get Email() {
            return config.validEmail;
        },
        get Password() {
            return config.validPassword;
        },
        expectedResult: "Pass"
    },
    {
        scenario: "Invalid credentials",
        Email: "invalid-user@example.com",
        Password: "InvalidPassword@123",
        expectedResult: "Fail"
    },
    {
        scenario: "Empty credentials",
        Email: "",
        Password: "",
        expectedResult: "Fail"
    }
];
