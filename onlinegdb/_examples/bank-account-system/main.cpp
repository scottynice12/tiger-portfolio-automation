/* Bank account system: checking and savings accounts share a base Account class,
   apply their own monthly rules, and reject bad transactions with exceptions. */
#include <iostream>
#include <vector>
#include <memory>
#include <stdexcept>
#include <algorithm>
#include <iomanip>
using namespace std;

class Account {
protected:
    string owner;
    double balance;
public:
    Account(string o, double b) : owner(o), balance(b) {}
    virtual ~Account() = default;
    virtual void monthEnd() = 0;
    virtual string type() const = 0;
    void deposit(double amt) {
        if (amt <= 0) throw invalid_argument("Deposit must be positive");
        balance += amt;
    }
    virtual void withdraw(double amt) {
        if (amt > balance) throw runtime_error("Insufficient funds");
        balance -= amt;
    }
    double getBalance() const { return balance; }
    string getOwner() const { return owner; }
    bool operator<(const Account& other) const { return balance < other.balance; }
};

class Checking : public Account {
    double fee;
public:
    Checking(string o, double b, double f) : Account(o, b), fee(f) {}
    void monthEnd() override { balance -= fee; }
    string type() const override { return "Checking"; }
};

class Savings : public Account {
    double rate;
    int withdrawals = 0;
public:
    Savings(string o, double b, double r) : Account(o, b), rate(r) {}
    void withdraw(double amt) override {
        if (++withdrawals > 3) throw runtime_error("Savings withdrawal limit reached");
        Account::withdraw(amt);
    }
    void monthEnd() override { balance *= (1 + rate / 12); withdrawals = 0; }
    string type() const override { return "Savings"; }
};

int main() {
    vector<unique_ptr<Account>> bank;
    bank.push_back(make_unique<Checking>("Ava", 1200, 5));
    bank.push_back(make_unique<Savings>("Ben", 5000, 0.04));
    bank.push_back(make_unique<Checking>("Cal", 300, 5));

    try { bank[2]->withdraw(500); }
    catch (const exception& e) { cout << "Error: " << e.what() << "\n"; }

    for (auto& a : bank) a->monthEnd();
    sort(bank.begin(), bank.end(), [](const auto& a, const auto& b) { return *b < *a; });
    for (auto& a : bank)
        cout << setw(8) << a->type() << "  " << a->getOwner() << "  $" << fixed << setprecision(2) << a->getBalance() << "\n";
}
