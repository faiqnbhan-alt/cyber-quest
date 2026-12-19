# Concept audit

This list shows which slide supports each lab, question, lesson line and term. `npm run audit` makes it from `data.json`.

Source: *Cybersecurity Week 4* (Module 11: Understanding Defense; Module 12: System and Network Defense), 140 slides. The slides belong to Cisco and are not in this repository. Slide N means page N of the PDF.

## Labs

| Level | Wave | What the player does | What the result teaches | Slides |
|---|---|---|---|---|
| Assets & Threats | Five stages | Put each job in its lifecycle stage. Then send the laptop through. | The laptop passed every stage in the right order. | 9 |
| Assets & Threats | The last day | This HR laptop is too old. Prepare it for disposal before it leaves the building. | The data is wiped, and the harmful parts follow the local guidelines. The sticker does not protect any data. | 9 |
| Defense-in-Depth | Build the layers | Place three devices between the Internet and the server. Which one comes first? | R1 checks its rules first. Then the firewall filters more and tracks the connections. | 12 |
| Defense-in-Depth | Same lock, same trick | The attacker has a key that opens the first lock. Tap a layer to change its lock. | This is diversity. The next layer is different, so the same trick fails. | 16 |
| Defense-in-Depth | The open leaf | An employee uses their own phone for work (BYOD). To an attacker, it is an open leaf. Protect the data. | MDM puts security settings on the phone, and limiting gives it only the access the job needs. | 15, 16, 28 |
| Operations & Policies | Read the log | One of these 8 log lines breaks the baseline. Find it and flag it. | Ben works in Sales, but opened an HR file. This breaks the baseline, so a security breach may have happened. | 24 |
| Operations & Policies | Harden the system | Stop the next attack. Change the settings to create a secure operating system (OS). | The log shows every event. Your OS is now more secure. | 19, 20 |
| Physical Security | Three intruders | This is a high-security data center. Choose one fence, and place the other barriers. | Bollards are short posts that stop vehicles. Now guards have time to act. | 36, 37, 41 |
| Physical Security | Set the scanner | Move the slider until the two error rates are equal. That point is the Crossover Error Rate (CER). (Extra: the slides name the CER, but do not explain this point.) | Both error rates are 8%. This is the CER. It describes the overall accuracy. For a secure door, Type II is still the more important error. | 40, 136 |
| Application Security | Bad input | Each field needs one validation rule. Choose the rule that stops bad input. | Good data still gets in. Validation rules help to keep data complete, accurate and consistent. | 49, 50 |
| Application Security | Which file changed? | A checksum turns data into values and adds them. Flag the file that changed during the transfer. | 18 and 22 are not equal, so prices.txt changed somewhere along the line. | 52 |
| Services & Protocols | The sniffer is listening | A packet sniffer reads everything in plaintext. Choose a secure protocol for each line. | FTPS prevents eavesdropping and tampering. The sniffer cannot read the password or the file. | 64, 69, 70 |
| Services & Protocols | Only the ports you need | This server has no email and no Telnet users. It needs only SSH and HTTPS. Close the other ports. | Only necessary ports are exposed. The scanner found no extra door. | 58, 64, 70 |
| Segmentation | Three servers, three zones | Put each server in the safest zone. Customers on the Internet need the website and email. | The VLAN separates sensitive HR data from the rest of the network. | 73, 74, 75 |
| Segmentation | The worm is inside | A trusted PC has a worm. It moves east-west, from server to server. Which setting helps most against it? | Zero Trust trusts nobody automatically and monitors all users all the time. So the worm cannot move around unseen. | 72, 76 |
| Wireless & Mobile | Find the rogue | Both access points have the same name. Flag the rogue one. | A rogue access point is unauthorized, and it often imitates a real one. | 83 |
| Wireless & Mobile | Harden the Wi-Fi | Three attacks are coming. Change the Wi-Fi settings to stop them. | Both sides authenticate each other before they connect, so the rogue fails. | 78, 79, 84 |
| Resilience | One link is not enough | All traffic uses one link. Build a second path that is safe. Then we cut the main link. | STP found the failure and unblocked the backup link. The traffic has a new path. | 98, 103, 104 |
| Resilience | Power trouble | Power events are coming. Choose the equipment and the plan for a blackout. | The UPS gave enough time to shut the systems down gracefully. No data was lost. | 115, 116 |
| Embedded & IoT | Set the decoy | An attacker is looking for a server. Decide what to leave exposed and what to protect. | The honeypot distracted the attacker, and every action was logged for review. | 134 |
| Embedded & IoT | A bad hostname | An infected camera calls botnet-control.example. Use the DNS sinkhole only on the bad hostname. | Good hostnames still resolve. The sinkhole only blocks the hostnames you choose. | 134 |

## Simplifications in the labs

The labs are models. These are the places where the model is simpler than real life, or where an example is ours and not from the slides.

- **Example details.** Names, file names, log lines, times, hostnames, form values and the checksum numbers are made-up examples. They only show a rule from the slides.
- **Defense-in-Depth, "Same lock, same trick".** A lock shape stands for a type of product or technique. Real attackers can use more than one exploit.
- **Defense-in-Depth, "The open leaf".** The slides describe the artichoke with borderless networks. The lab shows one leaf, an employee phone, and protects it with MDM (slide 28) and limiting (slide 16).
- **Physical Security, fences.** The intruder always fails at 2.5 m with a top guard. The slides only promise a limited delay, so the feedback says "delay".
- **Physical Security, scanner.** The curves and the 8% value are example numbers. Slide 40 defines Type I and Type II errors. Slide 136 names the Crossover Error Rate (CER) as a measure of overall accuracy. The slides do not say that the CER is the point where the two rates are equal. That is the standard definition, and the game uses it.
- **Segmentation, "The worm is inside".** The board shows the worm stopped at its first move. In real life, Zero Trust is a way to design access and monitoring. It is not one switch, and it does not promise to stop every worm.
- **Services, "The sniffer is listening".** The encrypted text is random characters, not real ciphertext.
- **Resilience, "One link is not enough".** STP is shown as a card. In a real network, it runs on the switches. The 0.5 and 60 minutes are example numbers. Slide 108 says that the change to the new path may not be immediate.
- **Resilience, "Power trouble".** The slides recommend a power system with conditioning in general. The lab uses one conditioning switch for spikes, sags and brownouts.
- **Embedded & IoT, "A bad hostname".** The choice is per hostname. A real DNS sinkhole uses a list of malicious hostnames.

## Questions

"Scenario" means a short workplace situation. The others are direct questions, sorting or ordering.

### Assets & Threats

| Question | Topic | Type | Slides |
|---|---|---|---|
| assets-01 | Vulnerability | scenario | 4 |
| assets-02 | Asset | scenario | 4 |
| assets-03 | Threat | scenario | 4 |
| assets-04 | Asset management | scenario | 5 |
| assets-05 | Procurement | order | 9 |
| assets-06 | Utilization | scenario | 9 |
| assets-07 | Deployment | choice | 9 |
| assets-08 | Disposal | sort | 9 |
| assets-09 | Asset classification | order | 6, 7 |
| assets-10 | Asset classification | choice | 7 |
| assets-11 | Threat | choice | 11 |
| assets-12 | Asset standards | choice | 8 |

### Defense-in-Depth

| Question | Topic | Type | Slides |
|---|---|---|---|
| depth-01 | Defense-in-depth | scenario | 12 |
| depth-02 | Edge router | scenario | 12 |
| depth-03 | Security onion | scenario | 14 |
| depth-04 | Firewall | scenario | 12 |
| depth-05 | Internal router | order | 12 |
| depth-06 | Security artichoke | choice | 15 |
| depth-07 | Limiting | sort | 16, 17 |
| depth-08 | Diversity | choice | 16 |
| depth-09 | Simplicity | choice | 17 |
| depth-10 | Obscurity | choice | 17 |
| depth-11 | Layering | choice | 13 |
| depth-12 | Security artichoke | choice | 15 |

### Operations & Policies

| Question | Topic | Type | Slides |
|---|---|---|---|
| policies-01 | Baseline configuration | scenario | 19 |
| policies-02 | Packet analyzer | scenario | 22 |
| policies-03 | Acceptable Use Policy (AUP) | scenario | 26 |
| policies-04 | Operating system logs | scenario | 21 |
| policies-05 | Company policies | sort | 24 |
| policies-06 | Mobile Device Management (MDM) | choice | 28 |
| policies-07 | Log file | order | 20 |
| policies-08 | BYOD | choice | 28 |
| policies-09 | Packet analyzer | choice | 22 |
| policies-10 | Security policies | choice | 24 |
| policies-11 | Configuration management | choice | 19 |
| policies-12 | Security policies | scenario | 25 |

### Physical Security

| Question | Topic | Type | Slides |
|---|---|---|---|
| physical-01 | Bollards | scenario | 36 |
| physical-02 | Biometrics | choice | 38 |
| physical-03 | Top guard | scenario | 37 |
| physical-04 | Fence | sort | 37 |
| physical-05 | Biometrics | scenario | 39 |
| physical-06 | False rejection (Type I) | choice | 40 |
| physical-07 | Security guards | choice | 42 |
| physical-08 | RFID asset tags | choice | 43 |
| physical-09 | Video surveillance | sort | 41, 42, 43 |
| physical-10 | False acceptance (Type II) | choice | 40 |
| physical-11 | Crossover Error Rate (CER) | scenario | 136 |
| physical-12 | Fence | choice | 37 |

### Application Security

| Question | Topic | Type | Slides |
|---|---|---|---|
| apps-01 | Staging environment | order | 45, 46 |
| apps-02 | Sandbox environment | scenario | 45 |
| apps-03 | Checksum | choice | 52 |
| apps-04 | Staging environment | scenario | 46 |
| apps-05 | Validation rule | sort | 50 |
| apps-06 | Camouflage | choice | 47 |
| apps-07 | Checksum | scenario | 52 |
| apps-08 | Code signing | scenario | 54 |
| apps-09 | Version control | choice | 53 |
| apps-10 | Normalization | choice | 47 |
| apps-11 | Secure cookies | scenario | 54 |
| apps-12 | Stored procedure | choice | 48 |

### Services & Protocols

| Question | Topic | Type | Slides |
|---|---|---|---|
| services-01 | DNS | scenario | 60 |
| services-02 | SSH | scenario | 64 |
| services-03 | DHCP | choice | 59 |
| services-04 | Telnet | sort | 64, 69, 70 |
| services-05 | ICMP | choice | 61 |
| services-06 | RIP | scenario | 62 |
| services-07 | TLS | choice | 69 |
| services-08 | FTPS | sort | 64, 69, 70 |
| services-09 | DHCP | scenario | 59 |
| services-10 | NTP | choice | 63 |
| services-11 | S/MIME | choice | 70 |
| services-12 | DNSSEC | choice | 60 |
| services-13 | SNMP | scenario | 69 |

### Segmentation

| Question | Topic | Type | Slides |
|---|---|---|---|
| segment-01 | VLAN | choice | 72 |
| segment-02 | DMZ | scenario | 74 |
| segment-03 | DMZ | choice | 74 |
| segment-04 | VLAN | scenario | 73 |
| segment-05 | LAN zone | order | 75 |
| segment-06 | Trunk | scenario | 72 |
| segment-07 | East-west traffic | sort | 76 |
| segment-08 | Zero Trust | scenario | 76 |
| segment-09 | North-south traffic | choice | 76 |
| segment-10 | VLAN | choice | 73 |
| segment-11 | DMZ | choice | 75 |
| segment-12 | Zero Trust | choice | 76 |

### Wireless & Mobile

| Question | Topic | Type | Slides |
|---|---|---|---|
| wireless-01 | WEP | order | 78, 79 |
| wireless-02 | NFC | choice | 85 |
| wireless-03 | Rogue access point | choice | 83 |
| wireless-04 | WPS | scenario | 79 |
| wireless-05 | WPA2 | scenario | 79 |
| wireless-06 | Mutual authentication | scenario | 84 |
| wireless-07 | Sideloading | sort | 90 |
| wireless-08 | Remote wiping | choice | 91 |
| wireless-09 | Containerization | choice | 87 |
| wireless-10 | EAP | scenario | 82 |
| wireless-11 | EAP | order | 81 |
| wireless-12 | Context-aware authentication | scenario | 91 |

### Resilience

| Question | Topic | Type | Slides |
|---|---|---|---|
| resilience-01 | Five nines | scenario | 96 |
| resilience-02 | Single point of failure | scenario | 98 |
| resilience-03 | N+1 redundancy | scenario | 99, 100 |
| resilience-04 | Mirroring (RAID) | sort | 102 |
| resilience-05 | Striping (RAID) | scenario | 101 |
| resilience-06 | Spanning Tree Protocol (STP) | choice | 103 |
| resilience-07 | First-hop redundancy | choice | 106 |
| resilience-08 | UPS | sort | 116 |
| resilience-09 | UPS | scenario | 115 |
| resilience-10 | Synchronous replication | sort | 107 |
| resilience-11 | UPS | choice | 116 |
| resilience-12 | Fault tolerance | choice | 112 |

### Embedded & IoT

| Question | Topic | Type | Slides |
|---|---|---|---|
| iot-01 | Stuxnet | scenario | 121 |
| iot-02 | Honeypot | scenario | 134 |
| iot-03 | Internet of Things (IoT) | scenario | 123 |
| iot-04 | Zigbee | scenario | 128 |
| iot-05 | Honeynet | sort | 134 |
| iot-06 | SCADA | choice | 122 |
| iot-07 | Timing attack | choice | 124 |
| iot-08 | RTOS | choice | 127 |
| iot-09 | Internet of Things (IoT) | sort | 131, 132, 133 |
| iot-10 | VoIP | scenario | 130 |
| iot-11 | Timing attack | choice | 124 |
| iot-12 | RTOS | choice | 127 |
| iot-13 | System on Chip (SoC) | choice | 125 |

## Before/after check

| Before | After | Topic | Slide |
|---|---|---|---|
| pre-diversity | post-diversity | Layers must be different, so the same technique does not work on all of them. | 16 |
| pre-dmz | post-dmz | Web servers are usually placed in the DMZ, so the internal network is not compromised. | 74 |
| pre-plaintext | post-plaintext | Telnet sends the username, password and data in plaintext. Use SSH. | 64 |
| pre-range | post-range | Range checks that data lies within a minimum and maximum value. | 50 |
| pre-spof | post-spof | If one part fails and the entire system fails, that part is a single point of failure. | 98 |

## Lesson lines and terms

| Level | Lesson lines | Terms |
|---|---|---|
| Assets & Threats | 4, 6, 7, 8, 9 | Asset (4), Vulnerability (4), Threat (4), Attack surface (5), Asset management (5), Asset classification (6), Asset standards (8), Procurement (9), Deployment (9), Utilization (9), Maintenance (9), Disposal (9) |
| Defense-in-Depth | 12, 14, 15, 16, 17 | Defense-in-depth (12), Edge router (12), Firewall (12), Internal router (12), Security onion (14), Security artichoke (15), Layering (16), Limiting (16), Diversity (16), Obscurity (17), Simplicity (17) |
| Operations & Policies | 19, 20, 22, 24, 27, 28 | Configuration management (19), Baseline configuration (19), Log file (20), Operating system logs (21), Application security logs (21), Packet analyzer (22), Company policies (24), Employee policies (24), Security policies (24), Acceptable Use Policy (AUP) (26), Remote access policy (26), BYOD (27), Mobile Device Management (MDM) (28) |
| Physical Security | 37, 38, 40, 41, 42, 43 | Fence (37), Bollards (36), Top guard (37), Biometrics (38), False rejection (Type I) (40), False acceptance (Type II) (40), Crossover Error Rate (CER) (136), Video surveillance (41), Security guards (42), RFID asset tags (43) |
| Application Security | 45, 46, 47, 50, 52, 54 | Sandbox environment (45), Staging environment (46), Provisioning (46), Normalization (47), Stored procedure (47), Obfuscation (47), Camouflage (47), Validation rule (50), Checksum (51, 52), Version control (45, 53), Code signing (54), Secure cookies (54) |
| Services & Protocols | 58, 59, 60, 62, 63, 64, 69, 70 | Port scanner (58), DHCP (59), DNS (60), DNSSEC (60), ICMP (61), RIP (62), NTP (63), SSH (64), Telnet (64), SCP (64), SNMP (69), TLS (69), FTPS (70), S/MIME (70) |
| Segmentation | 72, 74, 75, 76 | VLAN (72), Trunk (72), DMZ (74), LAN zone (75), Extranet zone (75), Internet zone (75), Zero Trust (76), East-west traffic (76), North-south traffic (76) |
| Wireless & Mobile | 78, 79, 82, 84, 90 | WEP (78), WPA (78), WPA2 (79), WPA3 (79), WPS (79), EAP (81), Rogue access point (83), Mutual authentication (84), NFC (85), Containerization (87), Jailbreaking (90), Rooting (90), Sideloading (90), Context-aware authentication (91), Remote wiping (91) |
| Resilience | 94, 96, 101, 102, 103, 116 | High availability (94), Five nines (96), Single point of failure (98), N+1 redundancy (99), Clustering (97), Mirroring (RAID) (102), Striping (RAID) (102), Parity (RAID) (102), Spanning Tree Protocol (STP) (103), First-hop redundancy (106), Synchronous replication (107), Asynchronous replication (107), Point-in-time replication (107), Fault tolerance (114), UPS (115) |
| Embedded & IoT | 121, 122, 127, 130, 134 | SCADA (121), Stuxnet (121), Internet of Things (IoT) (123), Timing attack (124), System on Chip (SoC) (125), RTOS (127), Zigbee (128), Shodan (128), VoIP (129), Honeypot (134), Honeynet (134), Honeyfiles (134), DNS sinkhole (134) |
