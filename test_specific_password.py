import sys
import os

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), 'backend')))

from app.core.attacks import password_attacker

target_password = "$ure$#02"
target_hash = password_attacker.hash_password(target_password, "md5")

hints = {
    "name": "Suresh",
    "year": "2002"
}

print(f"Testing password: {target_password}")
print(f"Hints provided: {hints}")

print("\n--- Testing with Low Intensity ---")
success, cracked_pwd, attempts = password_attacker.ai_guided_attack(target_hash, "md5", hints, "low")
print(f"Success: {success}")
if success:
    print(f"Cracked Password: {cracked_pwd}")
print(f"Attempts: {attempts}")

print("\n--- Testing with High Intensity ---")
import app.core.attacks as attacks
original_check = attacks.bcrypt.checkpw

found_sure = False

# Monkey patch checking locally to sniff the guesses
def sniff_check(guess, hash):
    global found_sure
    if "$ure$" in guess:
        found_sure = True
        print(f"DEBUG: Engine tried guess: {guess}")
    
    if guess == target_password:
         print(f"!!! CRACKED DURING SNIFFING: {guess} !!!")

# We use md5, intercepting hashlib 
import hashlib
original_md5 = hashlib.md5

def sniff_md5(guess_bytes):
    guess = guess_bytes.decode()
    global found_sure
    if "$ure$" in guess:
         if not found_sure:
             print("----------")
         found_sure = True
         print(f"DEBUG: Engine tried guess: {guess}")
    return original_md5(guess_bytes)
    
hashlib.md5 = sniff_md5

success, cracked_pwd, attempts = password_attacker.ai_guided_attack(target_hash, "md5", hints, "high")
print(f"Success: {success}")
if success:
    print(f"Cracked Password: {cracked_pwd}")
print(f"Attempts: {attempts}")

hashlib.md5 = original_md5
