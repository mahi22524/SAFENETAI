from fpdf import FPDF
import io

def format_complaint_text(data):
    cat = data.get('category', 'Other')
    is_sensitive = "Women" in cat
    is_financial = "Financial" in cat
    
    report = []
    report.append("🔷 Complaint Report")
    report.append("")
    report.append("1. User Details:")
    report.append(f"   Name: {data.get('name', 'N/A')}")
    report.append(f"   Phone Number: {data.get('phone', 'N/A')}")
    report.append(f"   Email: {data.get('email', 'N/A')}")
    report.append(f"   Location: {data.get('location', 'N/A')}")
    report.append("")
    
    report.append("2. Incident Details:")
    report.append(f"   Type of Crime: {data.get('incident_type', cat)}")
    report.append(f"   Date of Incident: {data.get('date', 'Recent')}")
    report.append(f"   Description: {data.get('description', '')}")
    report.append("")
    
    if is_financial:
        report.append("3. Financial Details:")
        report.append(f"   Amount Lost: {data.get('amount', 'N/A')}")
        report.append(f"   Transaction ID: {data.get('transaction_id', 'N/A')}")
        report.append(f"   Payment Method: {data.get('payment_method', 'N/A')}")
        report.append("")
        counter = 4
    else:
        counter = 3
        
    report.append(f"{counter}. Suspect Details:")
    report.append(f"   Handle / Phone / Platform: {data.get('suspect', 'None provided')}")
    report.append("")
    counter += 1
    
    report.append(f"{counter}. Evidence:")
    report.append("   Screenshots / Files: " + ("Attached/Available" if data.get('evidence') else "None"))
    report.append("")
    counter += 1
    
    report.append(f"{counter}. System Analysis:")
    if is_sensitive:
        report.append(f"   - This appears to be a case of {data.get('incident_type', 'Online Abuse')}.")
        report.append("   - Such incidents are commonly reported cybercrimes and should be reported immediately.")
    else:
        report.append(f"   - Brief explanation: {data.get('incident_type', 'Cybercrime')}.")
        report.append("   - It is a common cybercrime pattern in India.")
    report.append("")
    counter += 1
    
    report.append(f"{counter}. Recommended Actions:")
    if is_sensitive:
        report.append("   - Do NOT respond to the attacker")
        report.append("   - Save all evidence (screenshots, chats)")
        report.append("   - Block the offender")
        report.append("   - Report at cybercrime.gov.in (Women/Child related crime section)")
        report.append("   - Call 1930 for immediate help")
        report.append("")
        counter += 1
        report.append(f"{counter}. Support Note:")
        report.append("   - The user is not at fault. Stay calm and take action.")
    elif is_financial:
        report.append("   - Contact bank immediately")
        report.append("   - Call 1930")
        report.append("   - Report on cybercrime.gov.in")
    else:
        report.append("   - Call 1930")
        report.append("   - Report on cybercrime.gov.in")
        
    return "\n".join(report)


def generate_pdf(text_report):
    pdf = FPDF()
    pdf.add_page()
    pdf.set_auto_page_break(auto=True, margin=15)
    
    pdf.set_font("Arial", 'B', 16)
    
    # Process line by line
    for line in text_report.split('\n'):
        # Fix emojis for standard font
        if "🔷" in line:
            line = line.replace("🔷 Complaint Report", "OFFICIAL COMPLAINT REPORT")
        
        # safely encode to latin-1
        safe_line = line.encode('latin-1', 'replace').decode('latin-1')
        
        if safe_line.endswith(":") and len(safe_line) < 40 and not safe_line.startswith("   "):
            pdf.set_font("Arial", 'B', 12)
            pdf.cell(0, 8, safe_line, ln=True)
            pdf.set_font("Arial", '', 11) # Reset for indented body
        elif "OFFICIAL COMPLAINT REPORT" in safe_line:
            pdf.set_font("Arial", 'B', 16)
            pdf.cell(0, 15, safe_line, ln=True, align='C')
        else:
            pdf.set_font("Arial", '', 11)
            pdf.multi_cell(0, 6, safe_line)
            
    # Output to latin-1 bytes representation natively supported by FPDF for Python 3
    return pdf.output(dest='S').encode('latin-1')
